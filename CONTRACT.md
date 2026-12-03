# API CONTRACT — DO NOT DEVIATE

## Stack (FIXED — do not change)
- Backend: Node.js + Express.js + SQLite (better-sqlite3)
- Frontend: React + Vite
- Communication: HTTP + JSON
- NO PostgreSQL, NO MongoDB, NO TypeScript, NO ORM

## Database Tables
users(id, name, email, password_hash, role)
vehicles(id, user_id, plate_number, rfid_uid)
slots(id, label, status)  -- status: available | reserved | occupied
bookings(id, user_id, slot_id, start_time, end_time, status)  -- status: confirmed | expired | cancelled
logs(id, rfid_uid, gate, result, timestamp)
alerts(id, message, rfid_uid, timestamp, resolved)

## Endpoints (FINAL — do not add or rename)
POST   /api/auth/register        {name, email, password}
POST   /api/auth/login           {email, password}
POST   /api/vehicles             {userId, plateNumber, rfidUid}
GET    /api/vehicles/:userId
GET    /api/slots
POST   /api/bookings             {userId, slotId, startTime, endTime}
GET    /api/bookings/:userId
POST   /api/rfid/verify          {uid, gate}
POST   /api/slot/:id/status      {occupied: bool}
GET    /api/logs
GET    /api/alerts
PUT    /api/alerts/:id/resolve

## Security Notes (prototype only)
- Passwords stored as plain text (TODO: bcrypt in production)
- No JWT — simple userId stored in localStorage on frontend

## Response Codes
200 OK
400 Bad Request (missing fields)
401 Unauthorized (wrong password)
404 Not Found (resource missing)
409 Conflict (booking overlap, duplicate RFID)
500 Internal Server Error (unexpected failure — fallback only)```````````````

## Time Format Rules (LOCAL TIME — prototype only)
- All timestamps are stored in server local time (Asia/Kathmandu) in format YYYY-MM-DDTHH:MM:SS
- No timezone marker (no Z, no offset)
- Frontend MUST send times in this exact format
- Production would use UTC — this is a known limitation for the prototype
