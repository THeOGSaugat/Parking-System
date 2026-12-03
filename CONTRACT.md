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

## Response Codes
200 OK, 400 Bad Request, 401 Unauthorized, 404 Not Found, 409 Conflict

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