const express = require('express');
const cors = require('cors');
const db = require('./db');
console.log('Database schema initialized');
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Parking System API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
