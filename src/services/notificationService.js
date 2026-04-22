const generateMessage = (type, level, value, customMessage) => {
  if (customMessage) return customMessage;

  const data = {
    temperature: {
      label: 'Suhu Udara',
      unit: '°C',
      warning: `⚠️ Suhu terlalu tinggi (${value}°C). Bahaya: Tanaman bisa layu & penguapan berlebih. Solusi: Sistem menyalakan kipas pendingin (cooling) untuk menurunkan suhu.`,
      success: `✅ Suhu udara stabil (${value}°C). Kondisi ideal untuk fotosintesis. Solusi: Kipas dimatikan untuk menghemat energi.`,
      info: `ℹ️ Info Suhu: ${value}°C. Monitor kondisi lingkungan.`,
    },
    soil: {
      label: 'Kelembapan Tanah',
      unit: '%',
      warning: `⚠️ Tanah terlalu kering (${value}%). Bahaya: Akar tidak bisa menyerap nutrisi. Solusi: Sistem melakukan penyiraman otomatis (irrigation). Mohon cek tandon air.`,
      success: `✅ Tanah sudah lembap (${value}%). Kondisi akar optimal. Solusi: Penyiraman dihentikan otomatis.`,
      info: `ℹ️ Info Tanah: ${value}%. Kadar air terpantau.`,
    },
    humidity: {
      label: 'Kelembapan Udara',
      unit: '%',
      warning: `⚠️ Udara terlalu lembap (${value}%). Bahaya: Risiko pertumbuhan jamur & bakteri tinggi. Solusi: Harap buka ventilasi greenhouse secara manual.`,
      success: `✅ Kelembapan udara normal (${value}%). Risiko hama penyakit berkurang.`,
      info: `ℹ️ Info Kelembapan Udara: ${value}%.`,
    },
    light: {
      label: 'Intensitas Cahaya',
      unit: 'lux',
      warning: `⚠️ Cahaya sangat rendah (${value} lux). Bahaya: Pertumbuhan terhambat (etiolasi). Solusi: Cek apakah atap kotor atau terhalang bayangan.`,
      success: `✅ Intensitas cahaya membaik (${value} lux). Tanaman kembali mendapatkan cahaya yang cukup.`,
      info: `☀️ Cahaya optimal (${value} lux). Tanaman mendapatkan energi yang cukup.`,
    },
    system: {
      label: 'Sistem',
      error: '🚨 Sistem mendeteksi gangguan koneksi atau perangkat offline.',
      success: '✅ Sistem kembali normal.',
      info: `ℹ️ Informasi sistem: ${value}`,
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

const sendAlert = (io, { deviceId, type, value, level = 'info', message }) => {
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

  const icons = {
    success: '✅',
    info: 'ℹ️',
    warning: '⚠️',
    error: '🚨',
  };

  console.log(
    `${icons[level] || '🔔'} [NOTIFIKASI - ${level.toUpperCase()}] ${timestamp}: ${finalMessage}`
  );
};

const sendSystemLog = (io, message) => {
  sendAlert(io, {
    deviceId: 'system',
    type: 'system',
    value: '',
    message,
    level: 'info',
  });
};

module.exports = { sendAlert, sendSystemLog };