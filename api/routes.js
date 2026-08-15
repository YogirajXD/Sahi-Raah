// api/routes.js — Express router for district safety API
const express = require('express');
const router = express.Router();

let db; // injected from server.js
function setDb(database) { db = database; }

// GET /api/districts — all districts with scores
router.get('/districts', (req, res) => {
  try {
    const { state, minScore, maxScore } = req.query;
    let query = 'SELECT * FROM district_safety';
    const conditions = [];
    const params = [];

    if (state) {
      conditions.push('state = ?');
      params.push(state);
    }
    if (minScore !== undefined) {
      conditions.push('composite_score >= ?');
      params.push(Number(minScore));
    }
    if (maxScore !== undefined) {
      conditions.push('composite_score <= ?');
      params.push(Number(maxScore));
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY composite_score DESC';

    const rows = db.prepare(query).all(...params);
    res.json({ success: true, data: rows, count: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/districts/states — unique states list
router.get('/districts/states', (req, res) => {
  try {
    const rows = db.prepare('SELECT DISTINCT state FROM district_safety ORDER BY state').all();
    res.json({ success: true, data: rows.map(r => r.state) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/districts/:id — single district detail
router.get('/districts/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM district_safety WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ success: false, error: 'District not found' });
    res.json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/score — recalculate composite scores with custom weights
// Body: { crimeWeight: 0.4, healthWeight: 0.3, disasterWeight: 0.3 }
router.post('/score', (req, res) => {
  try {
    let { crimeWeight = 0.4, healthWeight = 0.3, disasterWeight = 0.3 } = req.body;

    // Normalize weights to sum to 1
    const total = crimeWeight + healthWeight + disasterWeight;
    if (total === 0) return res.status(400).json({ success: false, error: 'Weights must not all be zero' });
    crimeWeight /= total;
    healthWeight /= total;
    disasterWeight /= total;

    const rows = db.prepare('SELECT * FROM district_safety').all();
    const result = rows.map(row => ({
      id: row.id,
      name: row.name,
      state: row.state,
      lat: row.lat,
      lon: row.lon,
      crime_score: row.crime_score,
      health_score: row.health_score,
      disaster_score: row.disaster_score,
      composite_score: (
        row.crime_score * crimeWeight +
        row.health_score * healthWeight +
        row.disaster_score * disasterWeight
      ),
    }));

    res.json({
      success: true,
      weights: { crimeWeight, healthWeight, disasterWeight },
      data: result,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = { router, setDb };
