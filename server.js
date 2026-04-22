const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mqtt = require('mqtt');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { sendAlert, sendSystemLog } = require('./src/services/notificationService');
const setupDeviceRoutes = require('./src/routes/deviceRoutes');
require('dotenv').config();

// --- VALIDASI ENV ---
const requiredEnvs = [
  'SUPABASE_URL',
  'SUPABASE_KEY',
  'MQTT_URL',
  'MQTT_USER',
  'MQTT_PASS',
];

for (const envName of requiredEnvs) {
  if (!process.env[envName]) {
    throw new Error(`Environment variable ${envName} belum diisi`);
  }
}

const app = express();
app.use(cors());
app.use(express.json());

// --- SUPABASE ---
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

// --- THROTTLING HISTORI DB ---
const lastSaved = {
  temperature: 0,
  humidity: 0,
  soil: 0,
  light: 0,
};
const SAVE_INTERVAL = 60000; // 60 detik

// --- THROTTLING ALERT ---
const lastAlertSent = {};
const ALERT_INTERVAL = 60000; // 60 detik

function canSendAlert(key, interval = ALERT_INTERVAL) {
  const now = Date.now();
  if (!lastAlertSent[key] || now - lastAlertSent[key] > interval) {
    lastAlertSent[key] = now;
    return true;
  }
  return false;
}

// --- WATCHDOG ---
let lastSensorSeen = Date.now();
let isDeviceOfflineAlertSent = false;

// --- SENSOR TOPICS ---
const SENSOR_TOPICS = {
  'greenhouse/suhu': { type: 'temperature', unit: '°C' },
  'greenhouse/kelembapan': { type: 'humidity', unit: '%' },
  'greenhouse/tanah': { type: 'soil', unit: '%' },
  'greenhouse/cahaya': { type: 'light', unit: 'lux' },
};

// --- DEVICE STATUS TOPICS ---
const DEVICE_STATUS_TOPICS = {
  'greenhouse/led': 'lighting',
  'greenhouse/status': 'lighting',
  'greenhouse/cooling': 'cooling',
  'greenhouse/status/cooling': 'cooling',
  'greenhouse/irrigation': 'irrigation',
  'greenhouse/status/irrigation': 'irrigation',
};

// --- MQTT CONFIG ---
const mqttOptions = {
  username: process.env.MQTT_USER,
  password: process.env.MQTT_PASS,
  rejectUnauthorized: false,
};

const mqttClient = mqtt.connect(process.env.MQTT_URL, mqttOptions);

mqttClient.on('connect', () => {
  console.log('✅ Backend terhubung ke EMQX');

  mqttClient.subscribe('greenhouse/#', (err) => {
    if (err) {
      console.error('❌ Gagal subscribe ke greenhouse/#:', err.message);
    } else {
      console.log('📡 Subscribe ke greenhouse/# berhasil');
      sendSystemLog(io, 'Backend berhasil terhubung ke broker MQTT dan mulai monitoring greenhouse.');
    }
  });
});

mqttClient.on('offline', () => {
  console.error('❌ MQTT client offline!');

  if (canSendAlert('mqtt_offline', 30000)) {
    sendAlert(io, {
      deviceId: 'system',
      type: 'system',
      value: 'OFFLINE',
      level: 'error',
      message: '🚨 Koneksi ke broker MQTT terputus. Backend sementara tidak menerima data sensor.',
    });
  }
});

mqttClient.on('reconnect', () => {
  console.log('🔄 MQTT mencoba reconnect...');
});

mqttClient.on('close', () => {
  console.warn('⚠️ Koneksi MQTT ditutup');
});

mqttClient.on('error', (err) => {
  console.error('❌ MQTT Error:', err.message);
});

// --- MQTT MESSAGE HANDLER ---
mqttClient.on('message', async (topic, message) => {
  try {
    const payload = message.toString();
    console.log(`📩 [MQTT RECEIVE] Topik: ${topic} | Pesan: ${payload}`);

    // --- RESET WATCHDOG HANYA DARI SENSOR ---
    if (SENSOR_TOPICS[topic]) {
      lastSensorSeen = Date.now();

      if (isDeviceOfflineAlertSent) {
        console.log('✅ [WATCHDOG] Perangkat kembali ONLINE.');
        isDeviceOfflineAlertSent = false;

        const { error } = await supabase.from('activity_logs').insert([
          {
            title: 'Perangkat Online',
            description: 'ESP8266 kembali terhubung dan mengirimkan data.',
            type: 'automated',
            icon_type: 'wifi',
          },
        ]);

        if (error) {
          console.error('❌ Gagal simpan activity_logs (online):', error.message);
        }

        sendAlert(io, {
          deviceId: 'system',
          type: 'system',
          value: 'ONLINE',
          level: 'success',
          message: '✅ ESP8266 kembali online dan data sensor kembali diterima.',
        });
      }
    }

    // --- A. FEEDBACK STATUS DEVICE ---
    if (DEVICE_STATUS_TOPICS[topic]) {
      const status = payload.toUpperCase();
      const deviceId = DEVICE_STATUS_TOPICS[topic];

      const { error } = await supabase
        .from('device_controls')
        .update({ is_on: status === 'ON' })
        .eq('id', deviceId);

      if (error) {
        console.error(`❌ Gagal update device_controls (${deviceId}):`, error.message);
      } else {
        console.log(`✅ Status ${deviceId} diperbarui ke ${status}`);
      }

      io.emit('device_status', {
        topic,
        deviceId,
        status,
      });

      return;
    }

    // --- B. SENSOR HANDLER ---
    const sensorInfo = SENSOR_TOPICS[topic];
    if (!sensorInfo) return;

    const value = parseFloat(payload);
    if (isNaN(value)) return;

    const { type, unit } = sensorInfo;

    io.emit('sensor_update', { type, value, unit });

    // --- SIMPAN HISTORI KE DB DENGAN THROTTLING ---
    const now = Date.now();
    if (now - lastSaved[type] > SAVE_INTERVAL) {
      const { error } = await supabase
        .from('sensor_logs')
        .insert([{ type, value, unit }]);

      if (!error) {
        lastSaved[type] = now;
        console.log(`💾 [DB SAVE] Histori ${type} disimpan.`);
      } else {
        console.error(`❌ Gagal simpan sensor_logs (${type}):`, error.message);
      }
    }

    // --- AMBIL KONFIGURASI SENSOR ---
    const { data: config, error: configError } = await supabase
      .from('sensor_configs')
      .select('*')
      .eq('id', type)
      .single();

    if (configError) {
      console.error(`❌ Gagal ambil sensor_configs (${type}):`, configError.message);
      return;
    }

    if (!config || !config.is_active) return;

    // --- OTOMATISASI TANAH ---
    if (type === 'soil' && config.mode === 'auto') {
      if (value < config.min_threshold) {
        await triggerActuator('irrigation', 'ON', 'Tanah Kering');

        if (canSendAlert('soil_low')) {
          sendAlert(io, {
            deviceId: 'irrigation',
            type: 'soil',
            value,
            level: 'warning',
          });
        }
      } else if (value > config.max_threshold) {
        await triggerActuator('irrigation', 'OFF', 'Tanah Cukup');

        if (canSendAlert('soil_ok')) {
          sendAlert(io, {
            deviceId: 'irrigation',
            type: 'soil',
            value,
            level: 'success',
          });
        }
      }
    }

    // --- OTOMATISASI SUHU ---
    if (type === 'temperature' && config.mode === 'auto') {
      if (value > config.max_threshold) {
        await triggerActuator('cooling', 'ON', 'Suhu Panas');

        if (canSendAlert('temperature_high')) {
          sendAlert(io, {
            deviceId: 'cooling',
            type: 'temperature',
            value,
            level: 'warning',
          });
        }
      } else if (value < config.min_threshold) {
        await triggerActuator('cooling', 'OFF', 'Suhu Stabil');

        if (canSendAlert('temperature_ok')) {
          sendAlert(io, {
            deviceId: 'cooling',
            type: 'temperature',
            value,
            level: 'success',
          });
        }
      }
    }

    // --- MONITORING HUMIDITY ---
    if (type === 'humidity' && value > 85 && canSendAlert('humidity_high')) {
      sendAlert(io, {
        deviceId: 'system',
        type,
        value,
        level: 'warning',
      });
    }

    // --- MONITORING LIGHT ---
    if (type === 'light') {
      if (value < 200 && canSendAlert('light_low')) {
        sendAlert(io, {
          deviceId: 'system',
          type,
          value,
          level: 'warning',
        });
      } else if (value >= 200 && canSendAlert('light_ok')) {
        sendAlert(io, {
          deviceId: 'system',
          type,
          value,
          level: 'info',
        });
      }
    }
  } catch (err) {
    console.error('❌ Error saat memproses MQTT message:', err.message);
  }
});

// --- WATCHDOG CHECKER ---
setInterval(async () => {
  try {
    const now = Date.now();
    const diffInSeconds = (now - lastSensorSeen) / 1000;

    if (diffInSeconds > 60 && !isDeviceOfflineAlertSent) {
      console.warn(`🚨 [WATCHDOG] ESP8266 terdeteksi OFFLINE! (> ${diffInSeconds.toFixed(1)}s tidak ada data)`);

      const { error } = await supabase.from('activity_logs').insert([
        {
          title: 'Perangkat Offline',
          description: 'ESP8266 kehilangan koneksi atau mati. Monitoring terhenti.',
          type: 'error',
          icon_type: 'wifi-off',
        },
      ]);

      if (error) {
        console.error('❌ Gagal simpan activity_logs (offline):', error.message);
      }

      sendAlert(io, {
        deviceId: 'system',
        type: 'system',
        value: 'OFFLINE',
        level: 'error',
        message: '🚨 ESP8266 terdeteksi offline. Tidak ada data sensor masuk selama lebih dari 60 detik.',
      });

      isDeviceOfflineAlertSent = true;
    }
  } catch (err) {
    console.error('❌ Error pada watchdog checker:', err.message);
  }
}, 30000);

// --- TRIGGER ACTUATOR ---
async function triggerActuator(deviceId, state, reason) {
  try {
    const { data: currentDevice, error: readError } = await supabase
      .from('device_controls')
      .select('is_on')
      .eq('id', deviceId)
      .single();

    if (readError) {
      console.error(`❌ Gagal baca device_controls (${deviceId}):`, readError.message);
      return;
    }

    const targetState = state === 'ON';

    if (currentDevice && currentDevice.is_on !== targetState) {
      mqttClient.publish(`greenhouse/control/${deviceId}`, state);

      const { error: updateError } = await supabase
        .from('device_controls')
        .update({ is_on: targetState })
        .eq('id', deviceId);

      if (updateError) {
        console.error(`❌ Gagal update device_controls (${deviceId}):`, updateError.message);
        return;
      }

      const { error: logError } = await supabase.from('activity_logs').insert([
        {
          title: state === 'ON' ? `${deviceId} Activated` : `${deviceId} Deactivated`,
          description: reason,
          type: 'automated',
          icon_type:
            deviceId === 'irrigation'
              ? 'droplets'
              : deviceId === 'cooling'
              ? 'fan'
              : 'sun',
        },
      ]);

      if (logError) {
        console.error(`❌ Gagal simpan activity_logs (${deviceId}):`, logError.message);
      }
    }
  } catch (err) {
    console.error(`❌ Error pada triggerActuator (${deviceId}):`, err.message);
  }
}

// --- ROUTES ---
app.use('/api', setupDeviceRoutes(supabase, mqttClient));

// --- HEALTH CHECK ---
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    mqtt: mqttClient.connected ? 'CONNECTED' : 'DISCONNECTED',
    uptime: `${Math.floor(process.uptime())} seconds`,
    last_seen: new Date(lastSensorSeen).toLocaleString('id-ID'),
  });
});

// --- SOCKET CONNECTION ---
io.on('connection', (socket) => {
  console.log('📱 Dashboard Terhubung:', socket.id);
});

// --- START SERVER ---
const PORT = process.env.PORT || 5005;
server.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
});