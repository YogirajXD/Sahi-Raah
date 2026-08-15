CREATE TABLE IF NOT EXISTS district_safety (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  -- Normalized scores 0-100 (100 = safest)
  crime_score REAL NOT NULL DEFAULT 50,
  health_score REAL NOT NULL DEFAULT 50,
  disaster_score REAL NOT NULL DEFAULT 50,
  composite_score REAL NOT NULL DEFAULT 50,
  -- Raw data
  crimes_per_100k REAL,
  hospital_beds_per_1000 REAL,
  seismic_zone TEXT,          -- II, III, IV, V
  flood_risk TEXT,            -- Low, Medium, High, Very High
  cyclone_risk TEXT,          -- None, Low, Medium, High
  population INTEGER,
  -- Metadata
  lat REAL,
  lon REAL,
  data_year TEXT DEFAULT '2022-2023'
);

CREATE INDEX IF NOT EXISTS idx_state ON district_safety(state);
CREATE INDEX IF NOT EXISTS idx_composite ON district_safety(composite_score);
