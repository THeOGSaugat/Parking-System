const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
  try {
    const { userId, plateNumber, rfidUid } = req.body;
    if (!userId || !plateNumber || !rfidUid) {
      return res.status(400).json({ error: 'userId, plateNumber, and rfidUid are required' });
    }
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const existing = db.prepare('SELECT id FROM vehicles WHERE rfid_uid = ?').get(rfidUid);
    if (existing) {
      return res.status(409).json({ error: 'RFID card already linked to another vehicle' });
    }
    const result = db.prepare(
      'INSERT INTO vehicles (user_id, plate_number, rfid_uid) VALUES (?, ?, ?)'
    ).run(userId, plateNumber, rfidUid);
    res.json({ id: result.lastInsertRowid, userId, plateNumber, rfidUid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:userId', (req, res) => {
  try {
    const vehicles = db.prepare(
      'SELECT id, plate_number as plateNumber, rfid_uid as rfidUid FROM vehicles WHERE user_id = ?'
    ).all(req.params.userId);
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
