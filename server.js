const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mqtt = require('mqtt');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { sendAlert } = require('./src/services/notificationService');
const setupDeviceRoutes = require('./src/routes/deviceRoutes');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. Inisialisasi Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// --- KONFIGURASI THROTTLING ---
const lastSaved = { temperature: 0, humidity: 0, soil: 0, light: 0 };
const SAVE_INTERVAL = 60000; 

// --- KONFIGURASI WATCHDOG (POINT NO. 3) ---
let lastSensorSeen = Date.now();
let isDeviceOfflineAlertSent = false;

// 2. Konfigurasi MQTT
const mqttOptions = {
    username: process.env.MQTT_USER,
    password: process.env.MQTT_PASS,
    rejectUnauthorized: false 
};
const mqttClient = mqtt.connect(process.env.MQTT_URL, mqttOptions);

mqttClient.on('connect', () => {
    console.log('✅ Backend terhubung ke EMQX');
    mqttClient.subscribe('greenhouse/#');
});

mqttClient.on('offline', () => {
    console.error('❌ Broker MQTT Offline!');
    sendAlert(io, { deviceId: 'system', type: 'system', value: 'OFFLINE', level: 'error' });
});

// 3. Logika Utama: MQTT Message Handler
mqttClient.on('message', async (topic, message) => {
    const payload = message.toString();

    // RESET WATCHDOG: Setiap aktivitas di topik greenhouse/ dianggap tanda perangkat hidup
    if (topic.startsWith('greenhouse/')) {
        lastSensorSeen = Date.now();
        
        if (isDeviceOfflineAlertSent) {
            console.log("✅ [WATCHDOG] Perangkat kembali ONLINE.");
            isDeviceOfflineAlertSent = false;
            
            await supabase.from('activity_logs').insert([{
                title: "Perangkat Online",
                description: "ESP8266 kembali terhubung dan mengirimkan data.",
                type: "automated",
                icon_type: "wifi"
            }]);
        }
    }

    console.log(`📩 [MQTT RECEIVE] Topik: ${topic} | Pesan: ${payload}`);

    // --- A. FEEDBACK PERANGKAT (LED/STATUS) ---
    if (topic === 'greenhouse/led' || topic === 'greenhouse/status') {
        const status = payload.toUpperCase();
        await supabase.from('device_controls').update({ is_on: (status === 'ON') }).eq('id', 'lighting');
        io.emit('device_status', { topic, status });
        return; 
    }

    // --- B. PENANGANAN SENSOR ---
    const value = parseFloat(payload);
    let type = '';
    let unit = '';

    if (topic === 'greenhouse/suhu') { type = 'temperature'; unit = '°C'; }
    else if (topic === 'greenhouse/kelembapan') { type = 'humidity'; unit = '%'; }
    else if (topic === 'greenhouse/tanah') { type = 'soil'; unit = '%'; }
    else if (topic === 'greenhouse/cahaya') { type = 'light'; unit = 'lux'; }

    if (type && !isNaN(value)) {
        io.emit('sensor_update', { type, value, unit });

        // Simpan Histori ke DB (Throttling)
        const now = Date.now();
        if (now - lastSaved[type] > SAVE_INTERVAL) {
            const { error } = await supabase.from('sensor_logs').insert([{ type, value, unit }]);
            if (!error) {
                lastSaved[type] = now;
                console.log(`💾 [DB SAVE] Histori ${type} disimpan.`);
            }
        }

        // Ambil Konfigurasi dari DB untuk Otomatisasi
        const { data: config } = await supabase.from('sensor_configs').select('*').eq('id', type).single();
        
        if (config && config.is_active) {
            // 1. OTOMATISASI TANAH (SOIL)
            if (type === 'soil' && config.mode === 'auto') {
                if (value < config.min_threshold) {
                    await triggerActuator('irrigation', 'ON', 'Tanah Kering');
                    sendAlert(io, { deviceId: 'irrigation', type: 'soil', value, level: 'warning' });
                } else if (value > config.max_threshold) {
                    await triggerActuator('irrigation', 'OFF', 'Tanah Cukup');
                    sendAlert(io, { deviceId: 'irrigation', type: 'soil', value, level: 'success' });
                }
            }
            
            // 2. OTOMATISASI SUHU (TEMPERATURE)
            if (type === 'temperature' && config.mode === 'auto') {
                if (value > config.max_threshold) {
                    await triggerActuator('cooling', 'ON', 'Suhu Panas');
                    sendAlert(io, { deviceId: 'cooling', type: 'temperature', value, level: 'warning' });
                } else if (value < config.min_threshold) {
                    await triggerActuator('cooling', 'OFF', 'Suhu Stabil');
                    sendAlert(io, { deviceId: 'cooling', type: 'temperature', value, level: 'success' });
                }
            }

            // 3. MONITORING SAJA (Humidity & Light)
            if (type === 'humidity' && value > 85) sendAlert(io, { deviceId: 'system', type, value, level: 'warning' });
            if (type === 'light' && value < 200) sendAlert(io, { deviceId: 'system', type, value, level: 'warning' });
        }
    }
});

// --- INTERVAL CHECKER WATCHDOG (Setiap 30 detik) ---
setInterval(async () => {
    const now = Date.now();
    const diffInSeconds = (now - lastSensorSeen) / 1000;

    if (diffInSeconds > 60 && !isDeviceOfflineAlertSent) {
        console.warn(`🚨 [WATCHDOG] ESP8266 terdeteksi OFFLINE! (> ${diffInSeconds.toFixed(1)}s tidak ada data)`);
        
        await supabase.from('activity_logs').insert([{
            title: "Perangkat Offline",
            description: "ESP8266 kehilangan koneksi atau mati. Monitoring terhenti.",
            type: "error",
            icon_type: "wifi-off"
        }]);

        sendAlert(io, { 
            deviceId: 'system', 
            type: 'system', 
            value: 'OFFLINE', 
            level: 'error' 
        });

        isDeviceOfflineAlertSent = true;
    }
}, 30000);

async function triggerActuator(deviceId, state, reason) {
    const { data: currentDevice } = await supabase.from('device_controls').select('is_on').eq('id', deviceId).single();
    const targetState = (state === 'ON');

    if (currentDevice && currentDevice.is_on !== targetState) {
        mqttClient.publish(`greenhouse/control/${deviceId}`, state);
        await supabase.from('device_controls').update({ is_on: targetState }).eq('id', deviceId);
        await supabase.from('activity_logs').insert([{
            title: state === 'ON' ? `${deviceId} Activated` : `${deviceId} Deactivated`,
            description: reason,
            type: 'automated',
            icon_type: deviceId === 'irrigation' ? 'droplets' : (deviceId === 'cooling' ? 'fan' : 'sun')
        }]);
    }
}

// --- INTEGRASI RUTE TERPISAH ---
app.use('/api', setupDeviceRoutes(supabase, mqttClient));

// Health Check Utama
app.get('/api/health', (req, res) => {
    res.json({
        status: 'UP',
        mqtt: mqttClient.connected ? 'CONNECTED' : 'DISCONNECTED',
        uptime: Math.floor(process.uptime()) + ' seconds',
        last_seen: new Date(lastSensorSeen).toLocaleString('id-ID')
    });
});

io.on('connection', (socket) => {
    console.log('📱 Dashboard Terhubung:', socket.id);
});

const PORT = process.env.PORT || 5005;
server.listen(PORT, () => console.log(`🚀 Server berjalan di port ${PORT}`));