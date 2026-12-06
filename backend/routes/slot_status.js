const express = require('express');
const router = express.Router();
const db = require('../db');

const nowLocal = () => {
  return db.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime') AS now").get().now;
};

router.post('/:id/status', (req, res) => {
  try {
    const slotId = req.params.id;
    const { occupied } = req.body;
    if (typeof occupied !== 'boolean') {
      return res.status(400).json({ error: 'occupied must be true or false' });
    }
    const slot = db.prepare('SELECT id FROM slots WHERE id = ?').get(slotId);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if (occupied === true) {
      db.prepare("UPDATE slots SET status = 'occupied' WHERE id = ?").run(slotId);
    } else {
      const now = nowLocal();
      const activeBooking = db.prepare(`
        SELECT id FROM bookings
        WHERE slot_id = ? AND status = 'confirmed'
          AND start_time <= ? AND end_time > ?
      `).get(slotId, now, now);
      const newStatus = activeBooking ? 'reserved' : 'available';
      db.prepare('UPDATE slots SET status = ? WHERE id = ?').run(newStatus, slotId);
    }
    const updated = db.prepare('SELECT id, label, status FROM slots WHERE id = ?').get(slotId);
    res.json({ success: true, slot: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
