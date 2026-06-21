const mongoose = require('mongoose');

const petugasSchema = new mongoose.Schema(
  {
    nama_petugas: {
      type: String,
      required: [true, 'Nama petugas wajib diisi'],
      trim: true,
    },
    username: {
      type: String,
      required: [true, 'Username wajib diisi'],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password wajib diisi'],
    },
    jabatan: {
      type: String,
      required: [true, 'Jabatan wajib diisi'],
      trim: true,
    },
  },
  { timestamps: true }
);

// Collection di DB bernama "petugas"
module.exports = mongoose.model('Petugas', petugasSchema, 'petugas');
