const express = require('express');
const cors = require('cors');
const db = require('./db');
console.log('Database schema initialized');
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const slotRoutes = require('./routes/slots');
const bookingRoutes = require('./routes/bookings');
const rfidRoutes = require('./routes/rfid');
const slotStatusRoutes = require('./routes/slot_status');
const logsRoutes = require('./routes/logs');
const alertsRoutes = require('./routes/alerts');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/rfid', rfidRoutes);
app.use('/api/slot', slotStatusRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/alerts', alertsRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Parking System API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Auto-expire bookings whose end_time has passed (local time, ISO-with-T format)
setInterval(() => {
  try {
    const expired = db.prepare(`
      SELECT id, slot_id FROM bookings
      WHERE status = 'confirmed'
        AND end_time < strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')
    `).all();
    for (const b of expired) {
      db.prepare("UPDATE bookings SET status = 'expired' WHERE id = ?").run(b.id);
      const stillBooked = db.prepare(`
        SELECT id FROM bookings
        WHERE slot_id = ? AND status = 'confirmed'
          AND start_time <= strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')
          AND end_time > strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')
      `).get(b.slot_id);
      if (!stillBooked) {
        db.prepare("UPDATE slots SET status = 'available' WHERE id = ? AND status = 'reserved'").run(b.slot_id);
      }
    }
    if (expired.length > 0) console.log(`Auto-expired ${expired.length} bookings`);
  } catch (err) {
    console.error('Auto-expire error:', err.message);
  }
}, 60000);
