const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const alerts = db.prepare(`
      SELECT id, message, rfid_uid, timestamp, resolved
      FROM alerts
      WHERE resolved = 0
      ORDER BY id DESC
      LIMIT 50
    `).all();
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/resolve', (req, res) => {
  try {
    const result = db.prepare('UPDATE alerts SET resolved = 1 WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
