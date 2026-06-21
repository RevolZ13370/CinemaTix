require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const filmRoute = require('./routes/filmRoute');
const pelangganRoute = require('./routes/pelangganRoute');
const petugasRoute = require('./routes/petugasRoute');
const pemesananRoute = require('./routes/pemesananRoute');

const app = express();

// Koneksi ke MongoDB (db_cinematix)
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Root endpoint - cek server hidup
app.get('/', (req, res) => {
  res.send('CinemaTix API berjalan dengan baik 🎬');
});

// Routes utama
app.use('/api/film', filmRoute);
app.use('/api/pelanggan', pelangganRoute);
app.use('/api/petugas', petugasRoute);
app.use('/api/pemesanan', pemesananRoute);

// Handler untuk route yang tidak ditemukan
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server CinemaTix berjalan di http://localhost:${PORT}`);
});
