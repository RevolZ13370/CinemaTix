const mongoose = require('mongoose');

const pemesananSchema = new mongoose.Schema(
  {
    id_pelanggan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pelanggan', // relasi ke model Pelanggan (1:N -> Pelanggan ke Pemesanan)
      required: [true, 'id_pelanggan wajib diisi'],
    },
    id_film: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Film', // relasi ke model Film (1:N -> Film ke Pemesanan)
      required: [true, 'id_film wajib diisi'],
    },
    id_petugas: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Petugas', // relasi ke model Petugas (1:N -> Petugas ke Pemesanan)
      required: [true, 'id_petugas wajib diisi'],
    },
    nomor_kursi: {
      type: String,
      required: [true, 'Nomor kursi wajib diisi'],
      trim: true,
      uppercase: true,
    },
    tanggal_nonton: {
      type: Date,
      required: [true, 'Tanggal nonton wajib diisi'],
    },
  },
  { timestamps: true }
);

// Collection di DB bernama "pemesanan"
module.exports = mongoose.model('Pemesanan', pemesananSchema, 'pemesanan');
