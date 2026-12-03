const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
  try {
    const { userId, slotId, startTime, endTime } = req.body;
    if (!userId || !slotId || !startTime || !endTime) {
      return res.status(400).json({ error: 'userId, slotId, startTime, endTime are required' });
    }
    if (new Date(startTime) >= new Date(endTime)) {
      return res.status(400).json({ error: 'startTime must be before endTime' });
    }
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const slot = db.prepare('SELECT id, label FROM slots WHERE id = ?').get(slotId);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }
    const conflict = db.prepare(`
      SELECT id FROM bookings
      WHERE slot_id = ?
        AND status = 'confirmed'
        AND start_time < ?
        AND end_time > ?
    `).get(slotId, endTime, startTime);
    if (conflict) {
      return res.status(409).json({
        error: 'Slot already booked for this time',
        conflictBookingId: conflict.id
      });
    }
    const result = db.prepare(`
      INSERT INTO bookings (user_id, slot_id, start_time, end_time, status)
      VALUES (?, ?, ?, ?, 'confirmed')
    `).run(userId, slotId, startTime, endTime);
    db.prepare('UPDATE slots SET status = ? WHERE id = ?').run('reserved', slotId);
    res.json({
      id: result.lastInsertRowid,
      userId,
      slotId,
      slotLabel: slot.label,
      startTime,
      endTime,
      status: 'confirmed'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:userId', (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT b.id, b.slot_id as slotId, s.label as slotLabel,
             b.start_time as startTime, b.end_time as endTime, b.status
      FROM bookings b
      JOIN slots s ON b.slot_id = s.id
      WHERE b.user_id = ?
      ORDER BY b.start_time DESC
    `).all(req.params.userId);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
