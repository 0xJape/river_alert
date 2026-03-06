const express = require('express');
const router = express.Router();
const db = require('../database');

// GET all stations
router.get('/', (req, res) => {
  const stations = db.prepare('SELECT * FROM stations ORDER BY id ASC').all();
  res.json(stations);
});

// GET single station
router.get('/:id', (req, res) => {
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(req.params.id);
  if (!station) return res.status(404).json({ error: 'Station not found' });
  res.json(station);
});

// POST create station
router.post('/', (req, res) => {
  const { station_name, river_name, latitude, longitude, warning_level, danger_level } = req.body;
  if (!station_name || !river_name) {
    return res.status(400).json({ error: 'station_name and river_name are required' });
  }
  const result = db.prepare(`
    INSERT INTO stations (station_name, river_name, latitude, longitude, warning_level, danger_level)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(station_name, river_name, latitude || 0, longitude || 0, warning_level || 80, danger_level || 120);

  const newStation = db.prepare('SELECT * FROM stations WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(newStation);
});

// PUT update station (including thresholds)
router.put('/:id', (req, res) => {
  const { station_name, river_name, latitude, longitude, warning_level, danger_level } = req.body;
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(req.params.id);
  if (!station) return res.status(404).json({ error: 'Station not found' });

  db.prepare(`
    UPDATE stations
    SET station_name = ?, river_name = ?, latitude = ?, longitude = ?,
        warning_level = ?, danger_level = ?
    WHERE id = ?
  `).run(
    station_name || station.station_name,
    river_name || station.river_name,
    latitude ?? station.latitude,
    longitude ?? station.longitude,
    warning_level ?? station.warning_level,
    danger_level ?? station.danger_level,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM stations WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE station
router.delete('/:id', (req, res) => {
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(req.params.id);
  if (!station) return res.status(404).json({ error: 'Station not found' });
  db.prepare('DELETE FROM stations WHERE id = ?').run(req.params.id);
  res.json({ message: 'Station deleted' });
});

module.exports = router;
