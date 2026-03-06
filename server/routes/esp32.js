const express = require('express');
const router = express.Router();
const db = require('../database');

// ─── Helpers ─────────────────────────────────────────────────────────────────
function readTable(sid)  { return `node${parseInt(sid)}_readings`; }
function alertTable(sid) { return `node${parseInt(sid)}_alerts`;   }

/**
 * POST /api/esp32/data
 * Body: { station_id, water_level_cm, distance_cm }
 */
router.post('/data', (req, res) => {
  const { station_id = 1, water_level_cm, distance_cm } = req.body;

  if (water_level_cm === undefined || water_level_cm === null) {
    return res.status(400).json({ error: 'water_level_cm is required' });
  }

  const sid = parseInt(station_id);
  if (sid !== 1 && sid !== 2) {
    return res.status(400).json({ error: 'station_id must be 1 or 2' });
  }

  // Fetch station thresholds
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(sid);
  if (!station) {
    return res.status(404).json({ error: `Station ${sid} not found` });
  }

  // Determine status
  let status = 'Normal';
  if      (water_level_cm >= station.danger_level)  status = 'Danger';
  else if (water_level_cm >= station.warning_level) status = 'Warning';

  // Insert into per-node readings table
  const rTbl = readTable(sid);
  const readingResult = db.prepare(
    `INSERT INTO ${rTbl} (water_level_cm, status) VALUES (?, ?)`
  ).run(water_level_cm, status);

  const newReading = {
    ...db.prepare(`SELECT * FROM ${rTbl} WHERE id = ?`).get(readingResult.lastInsertRowid),
    station_id: sid
  };

  // Create alert if Warning/Danger — avoid duplicate unresolved
  let newAlert = null;
  if (status === 'Warning' || status === 'Danger') {
    const aTbl = alertTable(sid);
    const existing = db.prepare(
      `SELECT * FROM ${aTbl} WHERE alert_type = ? AND resolved = 0 ORDER BY created_at DESC LIMIT 1`
    ).get(status);

    if (!existing) {
      const message = status === 'Danger'
        ? `⚠️ DANGER: Water level at ${station.station_name} reached ${water_level_cm} cm! Possible flooding.`
        : `⚡ WARNING: Water level at ${station.station_name} is ${water_level_cm} cm. Monitor closely.`;

      const alertResult = db.prepare(
        `INSERT INTO ${aTbl} (water_level_cm, alert_type, message) VALUES (?, ?, ?)`
      ).run(water_level_cm, status, message);

      newAlert = {
        ...db.prepare(`SELECT * FROM ${aTbl} WHERE id = ?`).get(alertResult.lastInsertRowid),
        station_id: sid,
        station_name: station.station_name,
        river_name:   station.river_name
      };
    }
  }

  // Emit real-time events
  if (req.app.get('io')) {
    req.app.get('io').emit('new_reading', { reading: newReading, station, status, alert: newAlert });
    if (newAlert) req.app.get('io').emit('new_alert', newAlert);
  }

  res.status(201).json({ reading: newReading, status, alert: newAlert });
});

/**
 * GET /api/esp32/status
 * Returns most recent reading across both nodes.
 */
router.get('/status', (req, res) => {
  const stations = db.prepare('SELECT * FROM stations ORDER BY id ASC').all();
  let lastReading = null;
  let lastTime    = 0;

  for (const s of stations) {
    const tbl = readTable(s.id);
    const row = db.prepare(`SELECT * FROM ${tbl} ORDER BY id DESC LIMIT 1`).get();
    if (row) {
      const t = new Date(row.recorded_at + 'Z').getTime();
      if (t > lastTime) { lastTime = t; lastReading = { ...row, station_id: s.id, station_name: s.station_name }; }
    }
  }

  if (!lastReading) return res.json({ online: false, message: 'No data received yet.' });

  const diffMinutes = (Date.now() - lastTime) / 60000;
  res.json({
    online:        diffMinutes < 5,
    last_received: lastReading.recorded_at,
    minutes_ago:   Math.round(diffMinutes),
    station_name:  lastReading.station_name,
    last_level:    lastReading.water_level_cm,
    last_status:   lastReading.status
  });
});

module.exports = router;
