const mqtt = require('mqtt');
require('dotenv').config();

const mqttOptions = {
  username: process.env.MQTT_USER,
  password: process.env.MQTT_PASS,
  rejectUnauthorized: false,
};

const client = mqtt.connect(process.env.MQTT_URL, mqttOptions);

module.exports = client;