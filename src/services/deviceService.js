async function triggerActuator({ supabase, mqttClient, deviceId, state, reason }) {
  try {
    const { data: currentDevice, error: readError } = await supabase
      .from('device_controls')
      .select('is_on, mode')
      .eq('id', deviceId)
      .single();

    if (readError) {
      console.error(`❌ Gagal baca device_controls (${deviceId}):`, readError.message);
      return;
    }

    if (currentDevice?.mode !== 'auto') {
      console.log(`[AUTO SKIP] ${deviceId} is in manual mode. Automation ignored (${reason}).`);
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

module.exports = { triggerActuator };
