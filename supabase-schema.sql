CREATE TABLE netscout_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  status      TEXT DEFAULT 'running',
  network_range TEXT,
  agent_host  TEXT
);

CREATE TABLE netscout_devices (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id     UUID REFERENCES netscout_sessions(id) ON DELETE CASCADE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  ip             TEXT NOT NULL,
  mac            TEXT,
  hostname       TEXT,
  vendor         TEXT,
  os             TEXT,
  open_ports     JSONB DEFAULT '[]',
  services       JSONB DEFAULT '{}',
  vulnerabilities JSONB DEFAULT '[]'
);

CREATE TABLE netscout_wifi (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID REFERENCES netscout_sessions(id) ON DELETE CASCADE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  ssid             TEXT,
  bssid            TEXT,
  channel          INTEGER,
  signal_strength  INTEGER,
  security         TEXT,
  frequency        TEXT,
  nearby_networks  JSONB DEFAULT '[]'
);

CREATE TABLE netscout_speed (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id    UUID REFERENCES netscout_sessions(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  download_mbps FLOAT,
  upload_mbps   FLOAT,
  ping_ms       FLOAT,
  server_name   TEXT,
  server_host   TEXT
);

CREATE TABLE netscout_dns (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID REFERENCES netscout_sessions(id) ON DELETE CASCADE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  resolver_ip      TEXT,
  response_time_ms FLOAT,
  leak_detected    BOOLEAN DEFAULT FALSE,
  leaked_isps      JSONB DEFAULT '[]',
  records          JSONB DEFAULT '{}'
);

-- Enable Realtime on all tables
ALTER PUBLICATION supabase_realtime ADD TABLE netscout_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE netscout_devices;
ALTER PUBLICATION supabase_realtime ADD TABLE netscout_wifi;
ALTER PUBLICATION supabase_realtime ADD TABLE netscout_speed;
ALTER PUBLICATION supabase_realtime ADD TABLE netscout_dns;
