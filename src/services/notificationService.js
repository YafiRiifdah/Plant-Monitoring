const persistedAlertKeys = {};
const PERSIST_INTERVAL = 5 * 60 * 1000;

const generateMessage = (type, level, value, customMessage) => {
  if (customMessage) return customMessage;

  const data = {
    temperature: {
      label: 'Suhu Udara',
      unit: 'degC',
      warning: `Suhu terlalu tinggi (${value} degC). Bahaya: Tanaman bisa layu & penguapan berlebih. Solusi: Sistem menyalakan kipas pendingin (cooling) untuk menurunkan suhu.`,
      success: `Suhu udara stabil (${value} degC). Kondisi ideal untuk fotosintesis. Solusi: Kipas dimatikan untuk menghemat energi.`,
      info: `Info Suhu: ${value} degC. Monitor kondisi lingkungan.`,
    },
    soil: {
      label: 'Kelembapan Tanah',
      unit: '%',
      warning: `Tanah terlalu kering (${value}%). Bahaya: Akar tidak bisa menyerap nutrisi. Solusi: Sistem melakukan penyiraman otomatis (irrigation). Mohon cek tandon air.`,
      success: `Tanah sudah lembap (${value}%). Kondisi akar optimal. Solusi: Penyiraman dihentikan otomatis.`,
      info: `Info Tanah: ${value}%. Kadar air terpantau.`,
    },
    humidity: {
      label: 'Kelembapan Udara',
      unit: '%',
      warning: `Udara terlalu lembap (${value}%). Bahaya: Risiko pertumbuhan jamur & bakteri tinggi. Solusi: Sistem menyalakan cooling fan untuk membantu sirkulasi udara.`,
      success: `Kelembapan udara normal (${value}%). Cooling fan dapat dimatikan jika suhu juga sudah aman.`,
      info: `Info Kelembapan Udara: ${value}%.`,
    },
    light: {
      label: 'Intensitas Cahaya',
      unit: 'lux',
      warning: `Cahaya sangat rendah (${value} lux). Bahaya: Pertumbuhan terhambat (etiolasi). Solusi: Cek apakah atap kotor atau terhalang bayangan.`,
      success: `Intensitas cahaya membaik (${value} lux). Tanaman kembali mendapatkan cahaya yang cukup.`,
      info: `Cahaya optimal (${value} lux). Tanaman mendapatkan energi yang cukup.`,
    },
    system: {
      label: 'Sistem',
      error: 'Sistem mendeteksi gangguan koneksi atau perangkat offline.',
      success: 'Sistem kembali normal.',
      info: `Informasi sistem: ${value}`,
    },
  };

  const sensor = data[type];
  if (!sensor) return `Informasi ${type}: ${value}`;

  return (
    sensor[level] ||
    sensor.info ||
    `Status ${sensor.label}: ${value} ${sensor.unit || ''}`
  );
};

const getIconType = (type, level, deviceId) => {
  if (level === 'error') return 'alert-circle';
  if (type === 'temperature') return 'thermometer';
  if (type === 'soil') return 'droplets';
  if (type === 'humidity') return 'droplets';
  if (type === 'light') return 'sun';
  if (deviceId === 'cooling') return 'fan';
  if (deviceId === 'irrigation') return 'droplets';
  return 'bell';
};

const getLogTitle = (type, level, deviceId) => {
  const sensorLabels = {
    temperature: 'Peringatan Suhu',
    soil: 'Peringatan Kelembapan Tanah',
    humidity: 'Peringatan Kelembapan Udara',
    light: 'Peringatan Cahaya',
    system: 'Notifikasi Sistem',
  };

  if (deviceId && deviceId !== 'system') {
    return `${deviceId} ${level}`;
  }

  return sensorLabels[type] || `Notifikasi ${level}`;
};

const shouldPersistAlert = (level) => ['warning', 'error', 'success'].includes(level);

const canPersistAlert = (key, interval = PERSIST_INTERVAL) => {
  const now = Date.now();

  if (!persistedAlertKeys[key] || now - persistedAlertKeys[key] > interval) {
    persistedAlertKeys[key] = now;
    return true;
  }

  return false;
};

const persistAlert = async (supabase, payload, message) => {
  if (!supabase || !shouldPersistAlert(payload.level)) return;

  const key = `${payload.deviceId || 'system'}:${payload.type}:${payload.level}`;
  if (!canPersistAlert(key)) return;

  const { error } = await supabase.from('activity_logs').insert([
    {
      title: getLogTitle(payload.type, payload.level, payload.deviceId),
      description: message,
      type: payload.level === 'error' ? 'error' : 'automated',
      icon_type: getIconType(payload.type, payload.level, payload.deviceId),
    },
  ]);

  if (error) {
    console.error('[NOTIFICATION LOG] Failed to persist alert:', error.message);
  }
};

const sendAlert = async (
  io,
  { deviceId, type, value, level = 'info', message },
  options = {},
) => {
  const timestamp = new Date().toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const finalMessage = generateMessage(type, level, value, message);

  io.emit('alert_notification', {
    deviceId,
    type: `${type.toUpperCase()}_ALERT`,
    message: finalMessage,
    level,
    timestamp,
  });

  await persistAlert(options.supabase, { deviceId, type, value, level }, finalMessage);

  console.log(`[NOTIFICATION - ${level.toUpperCase()}] ${timestamp}: ${finalMessage}`);
};

const sendSystemLog = (io, message, options = {}) => {
  return sendAlert(
    io,
    {
      deviceId: 'system',
      type: 'system',
      value: '',
      message,
      level: 'info',
    },
    options,
  );
};

module.exports = { sendAlert, sendSystemLog };
