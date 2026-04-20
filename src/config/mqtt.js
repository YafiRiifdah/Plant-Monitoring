const mqtt = require('mqtt');
require('dotenv').config();

const client = mqtt.connect(process.env.MQTT_BROKER);

client.on('connect', () => {
    console.log('✅ Terhubung ke EMQX Broker');
    client.subscribe(process.env.TOPIC_SENSOR);
});

client.on('error', (err) => {
    console.error('❌ MQTT Connection Error:', err);
});

module.exports = client;