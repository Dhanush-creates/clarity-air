-- AirPulse - Supabase (PostgreSQL) schema
-- Run this in Supabase SQL Editor to create tables

-- Users (extends Supabase auth or standalone)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    notify_email_default BOOLEAN DEFAULT true,
    notify_whatsapp_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cities we track
CREATE TABLE IF NOT EXISTS cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    waqi_slug TEXT NOT NULL,
    country_code TEXT DEFAULT 'IN',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AQI readings from WAQI API
CREATE TABLE IF NOT EXISTS aqi_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
    city_name TEXT NOT NULL,
    aqi INTEGER NOT NULL,
    pm25 NUMERIC,
    pm10 NUMERIC,
    no2 NUMERIC,
    o3 NUMERIC,
    co NUMERIC,
    so2 NUMERIC,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_aqi_readings_city_recorded ON aqi_readings(city_name, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_aqi_readings_recorded ON aqi_readings(recorded_at DESC);

-- User alert definitions
CREATE TABLE IF NOT EXISTS user_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_name TEXT NOT NULL,
    pollutant TEXT NOT NULL DEFAULT 'aqi',
    operator TEXT NOT NULL DEFAULT 'gt',
    threshold NUMERIC NOT NULL,
    frequency_minutes INTEGER NOT NULL DEFAULT 60,
    notify_email BOOLEAN DEFAULT true,
    notify_whatsapp BOOLEAN DEFAULT false,
    notify_browser BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_alerts_user_active ON user_alerts(user_id, is_active);

-- When we actually sent an alert (for frequency window)
CREATE TABLE IF NOT EXISTS alert_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID NOT NULL REFERENCES user_alerts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_name TEXT NOT NULL,
    value NUMERIC NOT NULL,
    threshold NUMERIC NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    channel TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_alert_history_alert_sent ON alert_history(alert_id, sent_at DESC);

-- Predictions from Prophet (cached)
CREATE TABLE IF NOT EXISTS predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city_name TEXT NOT NULL,
    forecast_date DATE NOT NULL,
    predicted_aqi NUMERIC NOT NULL,
    lower_bound NUMERIC,
    upper_bound NUMERIC,
    model_trained_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(city_name, forecast_date)
);

CREATE INDEX IF NOT EXISTS idx_predictions_city_date ON predictions(city_name, forecast_date);

-- In-app notifications (for browser / poll)
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT,
    alert_id UUID REFERENCES user_alerts(id) ON DELETE SET NULL,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id) WHERE read_at IS NULL;

-- Seed a few cities (optional)
INSERT INTO cities (name, waqi_slug, country_code) VALUES
    ('Chennai', 'chennai', 'IN'),
    ('Mumbai', 'mumbai', 'IN'),
    ('Delhi', 'delhi', 'IN'),
    ('Bangalore', 'bangalore', 'IN'),
    ('Kolkata', 'kolkata', 'IN')
ON CONFLICT (name) DO NOTHING;
