const mqtt = require('mqtt');
require('dotenv').config();

const mqttOptions = {
    username: process.env.MQTT_USER,
    password: process.env.MQTT_PASS,
    rejectUnauthorized: false 
};

const client = mqtt.connect(process.env.MQTT_URL, mqttOptions);

client.on('connect', () => {
    console.log('🚀 Simulator Aktif: Mengirim data sensor dummy ke EMQX...');

    // Interval pengiriman data setiap 5 detik
    setInterval(() => {
        // 1. Simulasi Suhu (25 - 35 °C)
        const temp = (Math.random() * (35 - 25) + 25).toFixed(2);
        client.publish('greenhouse/suhu', temp.toString());

        // 2. Simulasi Kelembapan Udara (60 - 90 %)
        const hum = (Math.random() * (90 - 60) + 60).toFixed(2);
        client.publish('greenhouse/kelembapan', hum.toString());

        // 3. Simulasi Kelembapan Tanah (15 - 80 %)
        const soil = (Math.random() * (80 - 15) + 15).toFixed(2);
        client.publish('greenhouse/tanah', soil.toString());

        // 4. Simulasi Intensitas Cahaya (100 - 1000 lux)
        const light = Math.floor(Math.random() * (1000 - 100) + 100);
        client.publish('greenhouse/cahaya', light.toString());

        // LOG TAMBAHAN UNTUK MONITORING
        console.log(`📡 [SIMULATOR] Data Terkirim - Suhu: ${temp}°C | Tanah: ${soil}% | Cahaya: ${light} lux`);
    }, 5000); 
});

// Menambahkan feedback jika ada perintah kontrol dari Backend (Tes Safety Lock)
client.subscribe('greenhouse/control/#');

client.on('message', (topic, message) => {
    console.log(`🎮 [SIMULATOR RECEIVE] Menerima perintah kontrol: ${topic} -> ${message.toString()}`);
});

client.on('error', (err) => {
    console.error('❌ Simulator Error:', err.message);
});