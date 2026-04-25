const { sendAlert } = require('./notificationService');
const { triggerActuator } = require('./deviceService');

const SENSOR_TOPICS = {
  'greenhouse/suhu': { type: 'temperature', unit: '°C' },
  'greenhouse/kelembapan': { type: 'humidity', unit: '%' },
  'greenhouse/tanah': { type: 'soil', unit: '%' },
  'greenhouse/cahaya': { type: 'light', unit: 'lux' },
};

const DEVICE_STATUS_TOPICS = {
  'greenhouse/led': 'lighting',
  'greenhouse/status': 'lighting',
  'greenhouse/cooling': 'cooling',
  'greenhouse/status/cooling': 'cooling',
  'greenhouse/irrigation': 'irrigation',
  'greenhouse/status/irrigation': 'irrigation',
};

const lastSaved = {
  temperature: 0,
  humidity: 0,
  soil: 0,
  light: 0,
};

const lastAlertSent = {};

const SAVE_INTERVAL = 60000;
const ALERT_INTERVAL = 60000;

function canSendAlert(key, interval = ALERT_INTERVAL) {
  const now = Date.now();

  if (!lastAlertSent[key] || now - lastAlertSent[key] > interval) {
    lastAlertSent[key] = now;
    return true;
  }

  return false;
}

async function handleMqttMessage({
  topic,
  payload,
  supabase,
  mqttClient,
  io,
  watchdogState,
}) {
  console.log(`📩 [MQTT RECEIVE] Topik: ${topic} | Pesan: ${payload}`);

  if (SENSOR_TOPICS[topic]) {
    watchdogState.lastSensorSeen = Date.now();

    if (watchdogState.isDeviceOfflineAlertSent) {
      console.log('✅ [WATCHDOG] Perangkat kembali ONLINE.');
      watchdogState.isDeviceOfflineAlertSent = false;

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

  const sensorInfo = SENSOR_TOPICS[topic];
  if (!sensorInfo) return;

  const value = parseFloat(payload);
  if (isNaN(value)) return;

  const { type, unit } = sensorInfo;

  io.emit('sensor_update', { type, value, unit });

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

  if (type === 'soil' && config.mode === 'auto') {
    if (value < config.min_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'irrigation',
        state: 'ON',
        reason: 'Tanah Kering',
      });

      if (canSendAlert('soil_low')) {
        sendAlert(io, {
          deviceId: 'irrigation',
          type: 'soil',
          value,
          level: 'warning',
        });
      }
    } else if (value > config.max_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'irrigation',
        state: 'OFF',
        reason: 'Tanah Cukup',
      });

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

  if (type === 'temperature' && config.mode === 'auto') {
    if (value > config.max_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'cooling',
        state: 'ON',
        reason: 'Suhu Panas',
      });

      if (canSendAlert('temperature_high')) {
        sendAlert(io, {
          deviceId: 'cooling',
          type: 'temperature',
          value,
          level: 'warning',
        });
      }
    } else if (value < config.min_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'cooling',
        state: 'OFF',
        reason: 'Suhu Stabil',
      });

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

  if (type === 'humidity' && value > 85 && canSendAlert('humidity_high')) {
    sendAlert(io, {
      deviceId: 'system',
      type,
      value,
      level: 'warning',
    });
  }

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
}

module.exports = { handleMqttMessage };