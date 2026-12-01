-- =====================================================================
-- SCHEMA DATABASE SUPABASE UNTUK SMART EGG INCUBATOR IOT
-- =====================================================================
-- Sesuai dengan tabel yang benar-benar dipakai di project:
-- https://pgduktuaczxhwguyxqnl.supabase.co
-- Jalankan di SQL Editor hanya jika tabel belum ada.
-- =====================================================================

-- 1. TELEMETRI SENSOR
CREATE TABLE IF NOT EXISTS telemetry (
    id BIGSERIAL PRIMARY KEY,
    device_id UUID NOT NULL,
    batch_id UUID,
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    recorded_at_wib VARCHAR(30),
    suhu NUMERIC(5,2),
    kelembaban NUMERIC(5,2),
    target_suhu NUMERIC(5,2) DEFAULT 37.8,
    target_hum NUMERIC(5,2) DEFAULT 55,
    dimmer INT DEFAULT 0,
    servo INT DEFAULT 0,
    alat_on BOOLEAN DEFAULT TRUE,
    mode VARCHAR(30) DEFAULT 'OTOMATIS',
    override_servo INT,
    hari INT DEFAULT 1,
    jam_ke INT DEFAULT 0,
    fase INT DEFAULT 1,
    fase_nama VARCHAR(50),
    sensor_ok BOOLEAN DEFAULT TRUE,
    ntp_ok BOOLEAN DEFAULT TRUE,
    status_suhu VARCHAR(50) DEFAULT 'Normal',
    status_hum VARCHAR(50) DEFAULT 'Normal',
    status_sistem VARCHAR(100),
    bias NUMERIC(6,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_telemetry_recorded_at ON telemetry (recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_device_id ON telemetry (device_id, recorded_at DESC);

-- 2. CATATAN KEJADIAN
CREATE TABLE IF NOT EXISTS events (
    id BIGSERIAL PRIMARY KEY,
    device_id UUID,
    batch_id UUID,
    event_time TIMESTAMPTZ DEFAULT NOW(),
    event_time_wib VARCHAR(20),
    date_wib VARCHAR(20),
    type VARCHAR(20) DEFAULT 'info',
    message TEXT NOT NULL,
    meta JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_events_event_time ON events (event_time DESC);

-- 3. RIWAYAT PEMADAMAN LISTRIK
CREATE TABLE IF NOT EXISTS outages (
    id BIGSERIAL PRIMARY KEY,
    device_id UUID,
    started_at TIMESTAMPTZ,
    started_at_wib VARCHAR(30),
    ended_at TIMESTAMPTZ,
    ended_at_wib VARCHAR(30),
    duration_minutes INT,
    duration_text VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_outages_started_at ON outages (started_at DESC);

-- 4. STATUS RAK GESER TELUR
CREATE TABLE IF NOT EXISTS rack_state (
    device_id UUID PRIMARY KEY,
    interval_hours INT DEFAULT 8,
    last_turn_at TIMESTAMPTZ,
    next_direction VARCHAR(50) DEFAULT 'Kiri (Sisi X)',
    today_date VARCHAR(20),
    today_count INT DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. STATUS TERKINI PERANGKAT (dipakai untuk melanjutkan data realtime)
CREATE TABLE IF NOT EXISTS device_status (
    device_id UUID PRIMARY KEY,
    is_online BOOLEAN DEFAULT TRUE,
    last_payload_at TIMESTAMPTZ,
    suhu NUMERIC(5,2),
    kelembaban NUMERIC(5,2),
    target_suhu NUMERIC(5,2) DEFAULT 37.8,
    target_hum NUMERIC(5,2) DEFAULT 55,
    dimmer INT DEFAULT 0,
    servo INT DEFAULT 0,
    alat_on BOOLEAN DEFAULT TRUE,
    mode VARCHAR(30) DEFAULT 'OTOMATIS',
    hari INT DEFAULT 1,
    jam_ke INT DEFAULT 0,
    fase INT DEFAULT 1,
    fase_nama VARCHAR(50),
    mulai_wib VARCHAR(50),
    sensor_ok BOOLEAN DEFAULT TRUE,
    ntp_ok BOOLEAN DEFAULT TRUE,
    status_suhu VARCHAR(50),
    status_hum VARCHAR(50),
    status_sistem VARCHAR(100),
    bias NUMERIC(6,2),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SUBSCRIBER NOTIFIKASI TELEGRAM MULTI-USER
-- Catatan UI disimpan di first_name (kolom catatan tidak ada di tabel ini).
CREATE TABLE IF NOT EXISTS telegram_subscribers (
    id BIGSERIAL PRIMARY KEY,
    device_id UUID,
    chat_id VARCHAR(50) NOT NULL UNIQUE,
    username TEXT,
    first_name TEXT,
    last_name TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(20) DEFAULT 'admin',
    notify_outage BOOLEAN DEFAULT TRUE,
    notify_overheat BOOLEAN DEFAULT TRUE,
    notify_sensor BOOLEAN DEFAULT TRUE,
    notify_rack BOOLEAN DEFAULT TRUE,
    notify_daily BOOLEAN DEFAULT FALSE,
    subscribed_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ
);

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
ALTER TABLE telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE outages ENABLE ROW LEVEL SECURITY;
ALTER TABLE rack_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_subscribers ENABLE ROW LEVEL SECURITY;

-- Baca semua tabel
CREATE POLICY "Allow public read telemetry" ON telemetry FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read events" ON events FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read outages" ON outages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read rack_state" ON rack_state FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read device_status" ON device_status FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read telegram_subscribers" ON telegram_subscribers FOR SELECT TO anon, authenticated USING (true);

-- Tulis
CREATE POLICY "Allow public insert telemetry" ON telemetry FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public insert events" ON events FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public insert outages" ON outages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public manage rack_state" ON rack_state FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public manage device_status" ON device_status FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert telegram_subscribers" ON telegram_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update telegram_subscribers" ON telegram_subscribers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete telegram_subscribers" ON telegram_subscribers FOR DELETE TO anon, authenticated USING (true);
