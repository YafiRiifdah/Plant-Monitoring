const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const mqttClient = require('./src/config/mqtt');
const { sendAlert, sendSystemLog } = require('./src/services/notificationService');
const { handleMqttMessage, flushLatestSensorValues } = require('./src/services/mqttMessageHandler');
const setupDeviceRoutes = require('./src/routes/deviceRoutes');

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

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

const watchdogState = {
  lastSensorSeen: Date.now(),
  isDeviceOfflineAlertSent: false,
};

const HISTORY_SAVE_INTERVAL = 60000;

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

  sendAlert(io, {
    deviceId: 'system',
    type: 'system',
    value: 'OFFLINE',
    level: 'error',
    message: '🚨 Koneksi ke broker MQTT terputus. Backend sementara tidak menerima data sensor.',
  });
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

mqttClient.on('message', async (topic, message) => {
  try {
    await handleMqttMessage({
      topic,
      payload: message.toString(),
      supabase,
      mqttClient,
      io,
      watchdogState,
    });
  } catch (err) {
    console.error('❌ Error saat memproses MQTT message:', err.message);
  }
});

setInterval(async () => {
  try {
    const now = Date.now();
    const diffInSeconds = (now - watchdogState.lastSensorSeen) / 1000;

    if (diffInSeconds > 60 && !watchdogState.isDeviceOfflineAlertSent) {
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

      watchdogState.isDeviceOfflineAlertSent = true;
    }
  } catch (err) {
    console.error('❌ Error pada watchdog checker:', err.message);
  }
}, 30000);

setInterval(async () => {
  try {
    await flushLatestSensorValues(supabase);
  } catch (err) {
    console.error('Error saat menyimpan latest sensor values:', err.message);
  }
}, HISTORY_SAVE_INTERVAL);


// Route root untuk menampilkan pesan sukses deploy
app.get('/', (req, res) => {
  res.send('<h2>Backend Plant Monitoring berhasil dideploy! 🚀</h2>');
});

app.use('/api', setupDeviceRoutes(supabase, mqttClient));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    mqtt: mqttClient.connected ? 'CONNECTED' : 'DISCONNECTED',
    uptime: `${Math.floor(process.uptime())} seconds`,
    last_seen: new Date(watchdogState.lastSensorSeen).toLocaleString('id-ID'),
  });
});

io.on('connection', (socket) => {
  console.log('📱 Dashboard Terhubung:', socket.id);
});

const PORT = process.env.PORT || 5005;
server.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
});
