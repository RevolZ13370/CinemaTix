const mongoose = require('mongoose');

const filmSchema = new mongoose.Schema(
  {
    judul: {
      type: String,
      required: [true, 'Judul film wajib diisi'],
      trim: true,
    },
    genre: {
      type: String,
      required: [true, 'Genre wajib diisi'],
      trim: true,
    },
    sutradara: {
      type: String,
      required: [true, 'Nama sutradara wajib diisi'],
      trim: true,
    },
    durasi_menit: {
      type: Number,
      required: [true, 'Durasi film wajib diisi'],
      min: [1, 'Durasi minimal 1 menit'],
    },
    harga: {
      type: Number,
      required: [true, 'Harga tiket wajib diisi'],
      min: [0, 'Harga tidak boleh negatif'],
    },
  },
  { timestamps: true }
);

// Argumen ketiga "film" wajib disebutkan secara eksplisit.
// Tanpa ini, Mongoose otomatis akan mencari/membuat collection "films" (plural),
// padahal collection yang sudah ada di db_cinematix bernama "film" (singular).
module.exports = mongoose.model('Film', filmSchema, 'film');
