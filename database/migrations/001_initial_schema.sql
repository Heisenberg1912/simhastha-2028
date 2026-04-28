-- ═══════════════════════════════════════════════════════════════
-- Simhastha 2028 — Database Schema
-- ═══════════════════════════════════════════════════════════════

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";          -- geo queries
CREATE EXTENSION IF NOT EXISTS "timescaledb";      -- IoT time-series

-- ─── USERS ───
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone           VARCHAR(15) UNIQUE NOT NULL,
    name            VARCHAR(100),
    language        VARCHAR(5)  DEFAULT 'hi',     -- hi | en | gu | mr | ta
    state_code      VARCHAR(5),
    age             INT,
    emergency_contact VARCHAR(15),
    consents        JSONB DEFAULT '{}',           -- whatsapp, location, face_match
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    last_active_at  TIMESTAMPTZ
);

CREATE INDEX idx_users_phone ON users(phone);

-- ─── GHATS ───
CREATE TABLE ghats (
    id              VARCHAR(50) PRIMARY KEY,       -- e.g., 'ram_ghat'
    name            VARCHAR(100) NOT NULL,
    name_hindi      VARCHAR(100),
    location        GEOGRAPHY(POINT, 4326) NOT NULL,
    capacity        INT NOT NULL,
    area_sqm        FLOAT NOT NULL,
    is_amrit_snan_ghat BOOLEAN DEFAULT FALSE,
    metadata        JSONB DEFAULT '{}'
);

CREATE INDEX idx_ghats_location ON ghats USING GIST (location);

-- ─── MEDICAL CAMPS ───
CREATE TABLE medical_camps (
    id              VARCHAR(50) PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    name_hindi      VARCHAR(150),
    location        GEOGRAPHY(POINT, 4326) NOT NULL,
    capacity        INT NOT NULL,
    services        TEXT[],
    is_24x7         BOOLEAN DEFAULT FALSE,
    contact_phone   VARCHAR(15),
    status          VARCHAR(20) DEFAULT 'open'    -- open | busy | closed
);

CREATE INDEX idx_medical_location ON medical_camps USING GIST (location);

-- ─── CROWD READINGS (TimescaleDB hypertable) ───
CREATE TABLE crowd_readings (
    time            TIMESTAMPTZ NOT NULL,
    ghat_id         VARCHAR(50) NOT NULL,
    camera_id       VARCHAR(50),
    person_count    INT NOT NULL,
    density         FLOAT NOT NULL,
    source          VARCHAR(20),                   -- iot | cctv
    PRIMARY KEY (time, ghat_id, camera_id)
);

SELECT create_hypertable('crowd_readings', 'time', if_not_exists => TRUE);
CREATE INDEX idx_crowd_ghat_time ON crowd_readings (ghat_id, time DESC);

-- ─── INCIDENTS (SOS, Medical, Lost) ───
CREATE TABLE incidents (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    type            VARCHAR(30) NOT NULL,          -- sos | medical | lost | fire
    location        GEOGRAPHY(POINT, 4326),
    description     TEXT,
    severity        VARCHAR(20) DEFAULT 'medium',  -- low | medium | high | critical
    status          VARCHAR(20) DEFAULT 'open',    -- open | dispatched | resolved
    assigned_to     VARCHAR(100),                  -- responder ID
    eta_minutes     INT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    metadata        JSONB DEFAULT '{}'
);

CREATE INDEX idx_incidents_status ON incidents(status, type);
CREATE INDEX idx_incidents_user ON incidents(user_id, created_at DESC);

-- ─── LOST PERSON REPORTS ───
CREATE TABLE lost_reports (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_user_id UUID REFERENCES users(id),
    reporter_phone  VARCHAR(15) NOT NULL,
    person_name     VARCHAR(100),
    person_age      INT,
    last_seen_location TEXT,
    last_seen_time  TIMESTAMPTZ,
    photo_url       TEXT,
    embedding_id    VARCHAR(100),                  -- ES doc ID
    status          VARCHAR(20) DEFAULT 'searching', -- searching | found | closed
    matches_found   INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    found_at        TIMESTAMPTZ
);

-- ─── SHUTTLES ───
CREATE TABLE shuttles (
    id              VARCHAR(50) PRIMARY KEY,
    route_name      VARCHAR(150) NOT NULL,
    current_location GEOGRAPHY(POINT, 4326),
    next_stop       VARCHAR(100),
    eta_minutes     INT,
    occupancy_pct   INT,
    capacity        INT DEFAULT 50,
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ACCOMMODATION ───
CREATE TABLE accommodations (
    id              VARCHAR(50) PRIMARY KEY,
    type            VARCHAR(30) NOT NULL,          -- tent | dharamshala | hotel
    name            VARCHAR(200) NOT NULL,
    name_hindi      VARCHAR(200),
    location        GEOGRAPHY(POINT, 4326) NOT NULL,
    capacity        INT NOT NULL,
    available       INT NOT NULL,
    price_per_night INT NOT NULL,
    metadata        JSONB DEFAULT '{}'
);

-- ─── BOOKINGS ───
CREATE TABLE bookings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    accommodation_id VARCHAR(50) REFERENCES accommodations(id),
    nights          INT NOT NULL,
    check_in        DATE NOT NULL,
    total_price     INT NOT NULL,
    status          VARCHAR(20) DEFAULT 'confirmed',
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ALERTS LOG ───
CREATE TABLE alerts_log (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type            VARCHAR(30) NOT NULL,
    severity        VARCHAR(20) NOT NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    target_geo      GEOGRAPHY(POLYGON, 4326),
    recipients_count INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_created ON alerts_log(created_at DESC);
