const express = require('express');
const router = express.Router();
const db = require('../database');

function readTable(sid) { return `node${parseInt(sid)}_readings`; }

// GET readings
// Query params: station_id, hours (default 24), start_date, end_date, limit
router.get('/', (req, res) => {
  const { station_id, hours, start_date, end_date, limit } = req.query;

  const buildTimeWhere = (params) => {
    if (start_date && end_date) {
      params.push(start_date, end_date);
      return 'AND recorded_at BETWEEN ? AND ?';
    } else if (hours) {
      return `AND recorded_at >= datetime('now', '-${parseInt(hours)} hours')`;
    } else {
      return `AND recorded_at >= datetime('now', '-24 hours')`;
    }
  };

  const stations = station_id
    ? db.prepare('SELECT * FROM stations WHERE id = ?').all(parseInt(station_id))
    : db.prepare('SELECT * FROM stations ORDER BY id ASC').all();

  const lim = parseInt(limit) || 200;
  const all = [];

  for (const s of stations) {
    const tbl    = readTable(s.id);
    const params = [];
    const timeWhere = buildTimeWhere(params);
    const rows = db.prepare(
      `SELECT * FROM ${tbl} WHERE 1=1 ${timeWhere} ORDER BY recorded_at DESC LIMIT ?`
    ).all(...params, lim);
    rows.forEach((r) => all.push({
      ...r,
      station_id:   s.id,
      station_name: s.station_name,
      river_name:   s.river_name
    }));
  }

  all.sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
  if (limit) all.splice(lim);
  res.json(all);
});

// GET latest reading per station
router.get('/latest', (req, res) => {
  const stations = db.prepare('SELECT * FROM stations ORDER BY id ASC').all();
  const results  = [];

  for (const s of stations) {
    const tbl = readTable(s.id);
    const row = db.prepare(`SELECT * FROM ${tbl} ORDER BY id DESC LIMIT 1`).get();
    if (row) {
      results.push({
        ...row,
        station_id:    s.id,
        station_name:  s.station_name,
        river_name:    s.river_name,
        warning_level: s.warning_level,
        danger_level:  s.danger_level
      });
    }
  }
  res.json(results);
});

// GET chart data for a specific station
router.get('/chart/:station_id', (req, res) => {
  const sid  = parseInt(req.params.station_id);
  const hrs  = parseInt(req.query.hours) || 24;
  const tbl  = readTable(sid);
  const rows = db.prepare(
    `SELECT water_level_cm, status, recorded_at
     FROM ${tbl}
     WHERE recorded_at >= datetime('now', '-${hrs} hours')
     ORDER BY recorded_at ASC`
  ).all();
  res.json(rows);
});

module.exports = router;
