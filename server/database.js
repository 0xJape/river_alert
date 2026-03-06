// Uses Node.js built-in SQLite (available in Node >= 22.5.0)
// No native compilation or extra packages required.
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = path.join(__dirname, 'riveralert.db');
const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

// ─── Create Tables ──────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS stations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    station_name TEXT NOT NULL,
    river_name   TEXT NOT NULL,
    latitude     REAL NOT NULL DEFAULT 0,
    longitude    REAL NOT NULL DEFAULT 0,
    warning_level REAL NOT NULL DEFAULT 80,
    danger_level  REAL NOT NULL DEFAULT 120,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS node1_readings (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    water_level_cm  REAL NOT NULL,
    status          TEXT NOT NULL DEFAULT 'Normal',
    recorded_at     DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS node2_readings (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    water_level_cm  REAL NOT NULL,
    status          TEXT NOT NULL DEFAULT 'Normal',
    recorded_at     DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS node1_alerts (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    water_level_cm REAL NOT NULL,
    alert_type     TEXT NOT NULL,
    message        TEXT,
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved       INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS node2_alerts (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    water_level_cm REAL NOT NULL,
    alert_type     TEXT NOT NULL,
    message        TEXT,
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved       INTEGER NOT NULL DEFAULT 0
  );
`);

// ─── Seed Default Stations if empty ──────────────────────────────────────────
const { cnt } = db.prepare('SELECT COUNT(*) AS cnt FROM stations').get();
if (cnt === 0) {
  const insert = db.prepare(`
    INSERT INTO stations (station_name, river_name, latitude, longitude, warning_level, danger_level)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insert.run('Node 1 – Upstream',   'Tupi River', 6.327688, 124.953398, 80, 120);
  insert.run('Node 2 – Downstream', 'Tupi River', 6.336759, 124.949354, 80, 120);

  console.log('[DB] Seeded 2 default stations (Tupi, South Cotabato).');
}

module.exports = db;
