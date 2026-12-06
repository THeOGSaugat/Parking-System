const express = require('express');
const router = express.Router();
const db = require('../db');

const nowLocal = () => {
  return db.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime') AS now").get().now;
};

router.post('/verify', (req, res) => {
  try {
    const { uid, gate } = req.body;
    if (!uid || !gate) {
      return res.status(400).json({ error: 'uid and gate are required' });
    }
    const now = nowLocal();
    const vehicle = db.prepare(`
      SELECT v.id, v.user_id, v.plate_number, u.name
      FROM vehicles v
      JOIN users u ON v.user_id = u.id
      WHERE v.rfid_uid = ?
    `).get(uid);
    if (!vehicle) {
      db.prepare(`INSERT INTO logs (rfid_uid, gate, result, timestamp) VALUES (?, ?, 'denied_unknown', ?)`).run(uid, gate, now);
      db.prepare(`INSERT INTO alerts (message, rfid_uid, timestamp, resolved) VALUES (?, ?, ?, 0)`).run(`Unknown card scanned at ${gate}: ${uid}`, uid, now);
      return res.json({ allowed: false, reason: 'unknown_card' });
    }
    const booking = db.prepare(`
      SELECT b.id, b.slot_id, s.label
      FROM bookings b
      JOIN slots s ON b.slot_id = s.id
      WHERE b.user_id = ? AND b.status = 'confirmed'
        AND b.start_time <= ? AND b.end_time > ?
      ORDER BY b.start_time ASC LIMIT 1
    `).get(vehicle.user_id, now, now);
    if (!booking) {
      db.prepare(`INSERT INTO logs (rfid_uid, gate, result, timestamp) VALUES (?, ?, 'denied_no_booking', ?)`).run(uid, gate, now);
      db.prepare(`INSERT INTO alerts (message, rfid_uid, timestamp, resolved) VALUES (?, ?, ?, 0)`).run(`Valid card but no active booking: ${vehicle.name} (${vehicle.plate_number})`, uid, now);
      return res.json({ allowed: false, reason: 'no_valid_booking' });
    }
    db.prepare(`INSERT INTO logs (rfid_uid, gate, result, timestamp) VALUES (?, ?, 'allowed', ?)`).run(uid, gate, now);
    res.json({ allowed: true, slot: booking.slot_id, slotLabel: booking.label, message: `Welcome ${vehicle.name}`, userId: vehicle.user_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
