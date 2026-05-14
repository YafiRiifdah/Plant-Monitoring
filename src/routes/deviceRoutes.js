const express = require('express');
const router = express.Router();

const setupDeviceRoutes = (supabase, mqttClient) => {

    // 1. Ambil Status Awal Semua Device & Config Sensor
    // Digunakan saat Dashboard pertama kali dimuat agar UI sinkron dengan DB
    router.get('/initial-state', async (req, res) => {
        try {
            const { data: devices } = await supabase.from('device_controls').select('*');
            const { data: configs } = await supabase.from('sensor_configs').select('*');
            res.json({ devices, configs });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // 2. Kontrol Manual Device (Ubah ON/OFF atau Mode Auto/Manual)
    router.patch('/controls/:id', async (req, res) => {
        const { id } = req.params;
        const { is_on, mode } = req.body;

        try {
            // --- FITUR SAFETY LOCK: Ambil status mode saat ini ---
            const { data: current, error: fetchError } = await supabase
                .from('device_controls')
                .select('mode')
                .eq('id', id)
                .single();

            if (fetchError) throw fetchError;

            // Jika mencoba mengubah status ON/OFF saat mode masih 'auto', maka TOLAK
            // Kecuali jika user juga sekaligus mengirimkan perintah perubahan mode ke 'manual'
            if (is_on !== undefined && current.mode === 'auto' && mode !== 'manual') {
                console.warn(`⚠️ [SAFETY LOCK] Percobaan kontrol manual pada ${id} ditolak karena mode AUTO aktif.`);
                return res.status(400).json({ 
                    success: false, 
                    message: `Gagal! Matikan mode AUTO pada ${id} terlebih dahulu.` 
                });
            }

            const updateData = {};
            if (is_on !== undefined) updateData.is_on = is_on;
            if (mode !== undefined) updateData.mode = mode;

            // Proses Update ke Database
            const { error: updateError } = await supabase.from('device_controls').update(updateData).eq('id', id);

            if (!updateError) {
                console.log(`✅ [API PATCH] Update ID: ${id} | Power: ${is_on} | Mode: ${mode}`);

                if (is_on !== undefined) {
                    const message = is_on ? 'ON' : 'OFF';
                    
                    // Kirim perintah ke Hardware melalui MQTT
                    mqttClient.publish(`greenhouse/control/${id}`, message);
                    console.log(`📡 [MQTT PUBLISH] Mengirim ${message} ke greenhouse/control/${id}`);

                    // INSERT KE ACTIVITY LOGS: Mencatat riwayat kontrol manual
                    await supabase.from('activity_logs').insert([{
                        title: is_on ? `${id} Dinyalakan` : `${id} Dimatikan`,
                        description: `Perangkat dikontrol secara manual melalui dashboard.`,
                        type: 'manual',
                        icon_type: id === 'irrigation' ? 'droplets' : (id === 'cooling' ? 'fan' : 'sun')
                    }]);
                }

                res.json({ success: true, message: `Update ${id} berhasil` });
            } else {
                throw updateError;
            }
        } catch (error) {
            console.error(`❌ [ERROR] Gagal memproses kontrol ${id}:`, error.message);
            res.status(500).json({ error: error.message });
        }
    });

    // 3. Update Ambang Batas Sensor (Threshold)
    router.patch('/sensors/:id/threshold', async (req, res) => {
        const { id } = req.params;
        const { min_threshold, max_threshold, is_active, mode } = req.body;

        const updateData = {};
        if (min_threshold !== undefined) updateData.min_threshold = min_threshold;
        if (max_threshold !== undefined) updateData.max_threshold = max_threshold;
        if (is_active !== undefined) updateData.is_active = is_active;
        if (mode !== undefined) updateData.mode = mode;

        const { error } = await supabase
            .from('sensor_configs')
            .update(updateData)
            .eq('id', id);

        if (!error) {
            console.log(`⚙️ [CONFIG UPDATE] Threshold ${id} diperbarui: Min ${min_threshold}, Max ${max_threshold}`);
            res.json({ success: true, message: `Konfigurasi sensor ${id} diperbarui` });
        } else {
            res.status(500).json({ error: error.message });
        }
    });

    // 4. BARU: Ambil Histori Sensor untuk Grafik (Ambil 20 data terakhir)
    router.get('/sensor-logs/:type', async (req, res) => {
        const { type } = req.params; // Contoh: 'temperature', 'soil', dll.
        
        const { data, error } = await supabase
            .from('sensor_logs')
            .select('*')
            .eq('type', type)
            .order('created_at', { ascending: false })
            .limit(20);

        if (!error) {
            // Data di-reverse agar urutan waktu di grafik tampil dari lama ke baru (kiri ke kanan)
            res.json(data.reverse());
        } else {
            console.error(`❌ [ERROR] Gagal mengambil log histori ${type}:`, error.message);
            res.status(500).json({ error: error.message });
        }
    });

    // 5. Ambil activity logs terbaru untuk notification bell dan riwayat aktivitas
    router.get('/activity-logs', async (req, res) => {
        const limit = Math.min(Number(req.query.limit) || 20, 100);

        const { data, error } = await supabase
            .from('activity_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (!error) {
            res.json(data);
        } else {
            console.error('âŒ [ERROR] Gagal mengambil activity_logs:', error.message);
            res.status(500).json({ error: error.message });
        }
    });

    // 6. Calendar schedules
    router.get('/calendar-events', async (req, res) => {
        const { data, error } = await supabase
            .from('calendar_events')
            .select('*')
            .order('scheduled_at', { ascending: true });

        if (!error) {
            res.json(data);
        } else {
            console.error('[ERROR] Gagal mengambil calendar_events:', error.message);
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/calendar-events', async (req, res) => {
        const { title, type, description, scheduled_at } = req.body;

        if (!title || !type || !scheduled_at) {
            return res.status(400).json({
                error: 'title, type, dan scheduled_at wajib diisi',
            });
        }

        const { data, error } = await supabase
            .from('calendar_events')
            .insert([{ title, type, description, scheduled_at }])
            .select('*')
            .single();

        if (!error) {
            res.status(201).json(data);
        } else {
            console.error('[ERROR] Gagal membuat calendar_event:', error.message);
            res.status(500).json({ error: error.message });
        }
    });

    router.patch('/calendar-events/:id', async (req, res) => {
        const { id } = req.params;
        const { title, type, description, scheduled_at } = req.body;

        const updateData = {};
        if (title !== undefined) updateData.title = title;
        if (type !== undefined) updateData.type = type;
        if (description !== undefined) updateData.description = description;
        if (scheduled_at !== undefined) updateData.scheduled_at = scheduled_at;

        const { data, error } = await supabase
            .from('calendar_events')
            .update(updateData)
            .eq('id', id)
            .select('*')
            .single();

        if (!error) {
            res.json(data);
        } else {
            console.error('[ERROR] Gagal update calendar_event:', error.message);
            res.status(500).json({ error: error.message });
        }
    });

    router.delete('/calendar-events/:id', async (req, res) => {
        const { id } = req.params;

        const { error } = await supabase
            .from('calendar_events')
            .delete()
            .eq('id', id);

        if (!error) {
            res.json({ success: true });
        } else {
            console.error('[ERROR] Gagal hapus calendar_event:', error.message);
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};

module.exports = setupDeviceRoutes;
