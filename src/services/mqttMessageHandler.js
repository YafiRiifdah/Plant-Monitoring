const { sendAlert } = require('./notificationService');
const { triggerActuator } = require('./deviceService');

const SENSOR_TOPICS = {
  'greenhouse/suhu': { type: 'temperature', unit: 'degC' },
  'greenhouse/kelembapan': { type: 'humidity', unit: '%' },
  'greenhouse/tanah': { type: 'soil', unit: '%' },
  'greenhouse/cahaya': { type: 'light', unit: 'lux' },
};

const DEVICE_STATUS_TOPICS = {
  'greenhouse/led': 'lighting',
  'greenhouse/status': 'lighting',
  'greenhouse/lighting': 'lighting',
  'greenhouse/status/lighting': 'lighting',
  'greenhouse/shading': 'shading',
  'greenhouse/status/shading': 'shading',
  'greenhouse/cooling': 'cooling',
  'greenhouse/status/cooling': 'cooling',
  'greenhouse/irrigation': 'irrigation',
  'greenhouse/status/irrigation': 'irrigation',
};

const latestSensorValues = {};
const lastAlertSent = {};
const ALERT_INTERVAL = 60000;

function canSendAlert(key, interval = ALERT_INTERVAL) {
  const now = Date.now();

  if (!lastAlertSent[key] || now - lastAlertSent[key] > interval) {
    lastAlertSent[key] = now;
    return true;
  }

  return false;
}

function rememberLatestSensorValue({ type, value, unit }) {
  latestSensorValues[type] = {
    type,
    value,
    unit,
    dirty: true,
    receivedAt: new Date().toISOString(),
  };
}

async function getSensorConfig(supabase, type) {
  const { data, error } = await supabase
    .from('sensor_configs')
    .select('*')
    .eq('id', type)
    .single();

  if (error) {
    console.error(`[SENSOR CONFIG] Failed to fetch ${type}:`, error.message);
    return null;
  }

  return data;
}

function isAutoSensorActive(config) {
  return config && config.is_active && config.mode === 'auto';
}

async function isTemperatureRequestingCooling(supabase) {
  const latestTemperature = latestSensorValues.temperature;
  if (!latestTemperature) return false;

  const temperatureConfig = await getSensorConfig(supabase, 'temperature');
  if (!isAutoSensorActive(temperatureConfig)) return false;

  return latestTemperature.value > temperatureConfig.max_threshold;
}

async function isHumidityRequestingCooling(supabase) {
  const latestHumidity = latestSensorValues.humidity;
  if (!latestHumidity) return false;

  const humidityConfig = await getSensorConfig(supabase, 'humidity');
  if (!isAutoSensorActive(humidityConfig)) return false;

  return latestHumidity.value > humidityConfig.max_threshold;
}

async function flushLatestSensorValues(supabase) {
  const rows = Object.values(latestSensorValues)
    .filter((sensor) => sensor.dirty)
    .map(({ type, value, unit }) => ({ type, value, unit }));

  if (rows.length === 0) return;

  const { error } = await supabase.from('sensor_logs').insert(rows);

  if (error) {
    console.error('[DB SAVE] Failed to save latest sensor logs:', error.message);
    return;
  }

  for (const row of rows) {
    if (latestSensorValues[row.type]) {
      latestSensorValues[row.type].dirty = false;
    }
  }

  console.log(`[DB SAVE] Latest sensor history saved: ${rows.map((row) => row.type).join(', ')}`);
}

async function handleMqttMessage({
  topic,
  payload,
  supabase,
  mqttClient,
  io,
  watchdogState,
}) {
  console.log(`[MQTT RECEIVE] Topic: ${topic} | Payload: ${payload}`);

  if (SENSOR_TOPICS[topic]) {
    watchdogState.lastSensorSeen = Date.now();

    if (watchdogState.isDeviceOfflineAlertSent) {
      console.log('[WATCHDOG] Device is back online.');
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
        console.error('[ACTIVITY LOG] Failed to save online log:', error.message);
      }

      await sendAlert(io, {
        deviceId: 'system',
        type: 'system',
        value: 'ONLINE',
        level: 'success',
        message: 'ESP8266 kembali online dan data sensor kembali diterima.',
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
      console.error(`[DEVICE STATUS] Failed to update ${deviceId}:`, error.message);
    } else {
      console.log(`[DEVICE STATUS] ${deviceId} updated to ${status}`);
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
  rememberLatestSensorValue({ type, value, unit });

  const config = await getSensorConfig(supabase, type);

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
        await sendAlert(io, {
          deviceId: 'irrigation',
          type: 'soil',
          value,
          level: 'warning',
        }, { supabase });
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
        await sendAlert(io, {
          deviceId: 'irrigation',
          type: 'soil',
          value,
          level: 'success',
        }, { supabase });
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
        await sendAlert(io, {
          deviceId: 'cooling',
          type: 'temperature',
          value,
          level: 'warning',
        }, { supabase });
      }
    } else if (value < config.min_threshold) {
      if (await isHumidityRequestingCooling(supabase)) {
        console.log('[AUTO HOLD] Cooling stays ON because humidity is still high.');
      } else {
        await triggerActuator({
          supabase,
          mqttClient,
          deviceId: 'cooling',
          state: 'OFF',
          reason: 'Suhu Stabil',
        });
      }

      if (canSendAlert('temperature_ok')) {
        await sendAlert(io, {
          deviceId: 'cooling',
          type: 'temperature',
          value,
          level: 'success',
        }, { supabase });
      }
    }
  }

  if (type === 'humidity' && config.mode === 'auto') {
    if (value > config.max_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'cooling',
        state: 'ON',
        reason: 'Kelembapan Udara Tinggi',
      });

      if (canSendAlert('humidity_high')) {
        await sendAlert(io, {
          deviceId: 'cooling',
          type,
          value,
          level: 'warning',
        }, { supabase });
      }
    } else if (value < config.min_threshold) {
      if (await isTemperatureRequestingCooling(supabase)) {
        console.log('[AUTO HOLD] Cooling stays ON because temperature is still high.');
      } else {
        await triggerActuator({
          supabase,
          mqttClient,
          deviceId: 'cooling',
          state: 'OFF',
          reason: 'Kelembapan Udara Normal',
        });
      }

      if (canSendAlert('humidity_ok')) {
        await sendAlert(io, {
          deviceId: 'cooling',
          type,
          value,
          level: 'success',
        }, { supabase });
      }
    }
  }

  if (type === 'light' && config.mode === 'auto') {
    if (value < config.min_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'lighting',
        state: 'ON',
        reason: 'Cahaya Rendah',
      });

      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'shading',
        state: 'OFF',
        reason: 'Cahaya Rendah',
      });

      if (canSendAlert('light_low')) {
        await sendAlert(io, {
          deviceId: 'lighting',
          type,
          value,
          level: 'warning',
        }, { supabase });
      }
    } else if (value > config.max_threshold) {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'shading',
        state: 'ON',
        reason: 'Cahaya Terlalu Tinggi',
      });

      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'lighting',
        state: 'OFF',
        reason: 'Cahaya Terlalu Tinggi',
      });

      if (canSendAlert('light_high')) {
        await sendAlert(io, {
          deviceId: 'shading',
          type,
          value,
          level: 'warning',
          message: `Cahaya terlalu tinggi (${value} lux). Bahaya: Tanaman dapat mengalami stres panas. Solusi: Sistem mengaktifkan shading untuk mengurangi paparan cahaya.`,
        }, { supabase });
      }
    } else {
      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'lighting',
        state: 'OFF',
        reason: 'Cahaya Normal',
      });

      await triggerActuator({
        supabase,
        mqttClient,
        deviceId: 'shading',
        state: 'OFF',
        reason: 'Cahaya Normal',
      });

      if (canSendAlert('light_ok')) {
        await sendAlert(io, {
          deviceId: 'system',
          type,
          value,
          level: 'success',
        }, { supabase });
      }
    }
  }
}

module.exports = { handleMqttMessage, flushLatestSensorValues };
