const API_BASE_PATH = '/api';

const apiEndpoints = [
  {
    key: 'health',
    feature: 'System Health',
    method: 'GET',
    path: '/health',
    fullPath: `${API_BASE_PATH}/health`,
    frontendFunction: 'getBackendHealth',
    description: 'Check backend status, MQTT connection state, uptime, and last sensor seen time.',
    params: null,
    body: null,
    responseShape: {
      status: 'UP',
      mqtt: 'CONNECTED | DISCONNECTED',
      uptime: 'string',
      last_seen: 'string',
    },
  },
  {
    key: 'initialState',
    feature: 'Initial Device And Sensor State',
    method: 'GET',
    path: '/initial-state',
    fullPath: `${API_BASE_PATH}/initial-state`,
    frontendFunction: 'getInitialState',
    description: 'Fetch device controls and sensor configurations when the dashboard/control pages first load.',
    params: null,
    body: null,
    responseShape: {
      devices: 'device_controls[]',
      configs: 'sensor_configs[]',
    },
  },
  {
    key: 'updateDeviceControl',
    feature: 'Device Control',
    method: 'PATCH',
    path: '/controls/:id',
    fullPath: `${API_BASE_PATH}/controls/:id`,
    frontendFunction: 'updateDeviceControl',
    description: 'Update a device power state or mode. If a device is in auto mode, manual ON/OFF is rejected unless mode is changed to manual in the same request.',
    params: {
      id: 'Device id, for example irrigation, cooling, lighting, or shading if it exists in device_controls.',
    },
    body: {
      is_on: 'boolean | optional',
      mode: 'auto | manual | optional',
    },
    responseShape: {
      success: true,
      message: 'string',
    },
  },
  {
    key: 'updateSensorThreshold',
    feature: 'Sensor Threshold',
    method: 'PATCH',
    path: '/sensors/:id/threshold',
    fullPath: `${API_BASE_PATH}/sensors/:id/threshold`,
    frontendFunction: 'updateSensorThreshold',
    description: 'Update min/max threshold and active state for a sensor configuration.',
    params: {
      id: 'Sensor id: temperature, humidity, soil, or light.',
    },
    body: {
      min_threshold: 'number',
      max_threshold: 'number',
      is_active: 'boolean',
    },
    responseShape: {
      success: true,
      message: 'string',
    },
  },
  {
    key: 'getSensorLogs',
    feature: 'Sensor History',
    method: 'GET',
    path: '/sensor-logs/:type',
    fullPath: `${API_BASE_PATH}/sensor-logs/:type`,
    frontendFunction: 'getSensorLogs',
    description: 'Fetch the latest 20 sensor log rows for chart and history views. Backend returns oldest-to-newest order for charts.',
    params: {
      type: 'Sensor type: temperature, humidity, soil, or light.',
    },
    body: null,
    responseShape: [
      {
        id: 'number | string',
        type: 'temperature | humidity | soil | light',
        value: 'number',
        unit: 'string',
        created_at: 'string',
      },
    ],
  },
  {
    key: 'getActivityLogs',
    feature: 'Activity Logs And Notification History',
    method: 'GET',
    path: '/activity-logs?limit=:limit',
    fullPath: `${API_BASE_PATH}/activity-logs`,
    frontendFunction: 'getActivityLogs',
    description: 'Fetch latest activity logs for notification history and recent activity views.',
    params: {
      limit: 'Optional number of latest rows to return. Defaults to 20, max 100.',
    },
    body: null,
    responseShape: [
      {
        id: 'number | string',
        title: 'string',
        description: 'string',
        type: 'manual | automated | error | string',
        icon_type: 'string',
        created_at: 'string',
      },
    ],
  },
];

const realtimeEvents = [
  {
    key: 'sensorUpdate',
    transport: 'Socket.IO',
    event: 'sensor_update',
    frontendHandler: 'onSensorUpdate',
    description: 'Realtime sensor value pushed after MQTT messages are received.',
    payloadShape: {
      type: 'temperature | humidity | soil | light',
      value: 'number',
      unit: 'string',
    },
  },
  {
    key: 'deviceStatus',
    transport: 'Socket.IO',
    event: 'device_status',
    frontendHandler: 'onDeviceStatus',
    description: 'Realtime device status pushed after hardware status topics are received.',
    payloadShape: {
      topic: 'string',
      deviceId: 'string',
      status: 'ON | OFF',
    },
  },
  {
    key: 'alertNotification',
    transport: 'Socket.IO',
    event: 'alert_notification',
    frontendHandler: 'onAlertNotification',
    description: 'Realtime alert notification emitted by sensor automation, watchdog, or system logs.',
    payloadShape: {
      deviceId: 'string',
      type: 'string',
      message: 'string',
      level: 'success | info | warning | error',
      timestamp: 'string',
    },
  },
];

function buildEndpoint(path, baseUrl = '') {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, '');
  return `${normalizedBaseUrl}${API_BASE_PATH}${path}`;
}

function getEndpointByKey(key) {
  return apiEndpoints.find((endpoint) => endpoint.key === key);
}

function getEndpointsForFrontend(baseUrl = '') {
  return apiEndpoints.map((endpoint) => ({
    ...endpoint,
    url: `${baseUrl.replace(/\/$/, '')}${endpoint.fullPath}`,
  }));
}

module.exports = {
  API_BASE_PATH,
  apiEndpoints,
  realtimeEvents,
  buildEndpoint,
  getEndpointByKey,
  getEndpointsForFrontend,
};
