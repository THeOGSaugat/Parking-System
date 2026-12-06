const db = require('./db');

const seed = db.transaction(() => {
  // Clear tables in foreign-key-safe order
  for (const table of ['alerts', 'logs', 'bookings', 'slots', 'vehicles', 'users']) {
    db.prepare(`DELETE FROM ${table}`).run();
  }
  // Reset AUTOINCREMENT counters
  db.prepare('DELETE FROM sqlite_sequence').run();

  // Slots
  const insertSlot = db.prepare("INSERT INTO slots (label, status) VALUES (?, 'available')");
  for (let i = 1; i <= 4; i++) {
    insertSlot.run(`Slot ${i}`);
  }

  // Users — passwords stored as plain text. TODO: bcrypt in production
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  insertUser.run('Admin User', 'admin@test.com', 'admin123', 'admin');
  const studentId = insertUser.run('Test Student', 'student@test.com', 'student123', 'student').lastInsertRowid;
  const student2Id = insertUser.run('Second Student', 'student2@test.com', 'student2123', 'student').lastInsertRowid;

  // Vehicles (one per student)
  const insertVehicle = db.prepare(
    'INSERT INTO vehicles (user_id, plate_number, rfid_uid) VALUES (?, ?, ?)'
  );
  insertVehicle.run(studentId, 'BA-2-CHA-1234', 'A1B2C3D4');
  insertVehicle.run(student2Id, 'BA-2-CHA-5678', 'DEADBEEF');
});

seed();

console.log('✅ Seeded 4 slots, 3 users, 2 vehicles');
process.exit(0);
