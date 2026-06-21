const mongoose = require('mongoose');

const pelangganSchema = new mongoose.Schema(
  {
    nama_pelanggan: {
      type: String,
      required: [true, 'Nama pelanggan wajib diisi'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    nomor_hp: {
      type: String,
      required: [true, 'Nomor HP wajib diisi'],
      trim: true,
    },
    tanggal_daftar: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Collection di DB bernama "pelanggan" (singular), bukan "pelanggans"
module.exports = mongoose.model('Pelanggan', pelangganSchema, 'pelanggan');
