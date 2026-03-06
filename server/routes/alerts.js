const express = require('express');
const router = express.Router();
const db = require('../database');

function alertTable(sid) { return `node${parseInt(sid)}_alerts`; }

// Fetch all alerts across all (or one) station, merged and sorted
function fetchAlerts({ station_id, resolved, limit = 50 } = {}) {
  const stations = station_id
    ? db.prepare('SELECT * FROM stations WHERE id = ?').all(parseInt(station_id))
    : db.prepare('SELECT * FROM stations ORDER BY id ASC').all();

  const all = [];
  for (const s of stations) {
    const tbl    = alertTable(s.id);
    const params = [];
    let   where  = 'WHERE 1=1';
    if (resolved !== undefined) { where += ' AND resolved = ?'; params.push(parseInt(resolved)); }
    const rows = db.prepare(`SELECT * FROM ${tbl} ${where} ORDER BY created_at DESC LIMIT ?`)
      .all(...params, parseInt(limit));
    rows.forEach((r) => all.push({
      ...r,
      station_id:   s.id,
      station_name: s.station_name,
      river_name:   s.river_name
    }));
  }
  all.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return all.slice(0, parseInt(limit));
}

// GET /api/alerts
router.get('/', (req, res) => {
  res.json(fetchAlerts(req.query));
});

// GET /api/alerts/active
router.get('/active', (req, res) => {
  res.json(fetchAlerts({ resolved: 0 }));
});

// PUT /api/alerts/:station_id/:id/resolve
router.put('/:station_id/:id/resolve', (req, res) => {
  const sid = parseInt(req.params.station_id);
  const id  = parseInt(req.params.id);
  const tbl = alertTable(sid);

  const alert = db.prepare(`SELECT * FROM ${tbl} WHERE id = ?`).get(id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });

  db.prepare(`UPDATE ${tbl} SET resolved = 1 WHERE id = ?`).run(id);
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(sid);
  res.json({
    ...db.prepare(`SELECT * FROM ${tbl} WHERE id = ?`).get(id),
    station_id:   sid,
    station_name: station?.station_name,
    river_name:   station?.river_name
  });
});

// PUT /api/alerts/station/:station_id/resolve-all
router.put('/station/:station_id/resolve-all', (req, res) => {
  const tbl = alertTable(req.params.station_id);
  db.prepare(`UPDATE ${tbl} SET resolved = 1 WHERE resolved = 0`).run();
  res.json({ message: 'All alerts resolved for station' });
});

module.exports = router;
