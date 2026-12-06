const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const logs = db.prepare(`
      SELECT id, rfid_uid, gate, result, timestamp
      FROM logs
      ORDER BY id DESC
      LIMIT 50
    `).all();
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
