const express = require('express');
const router = express.Router();
const Pemesanan = require('../models/Pemesanan');

const populateOptions = [
  { path: 'id_pelanggan', select: 'nama_pelanggan email nomor_hp' },
  { path: 'id_film', select: 'judul genre durasi_menit harga' },
  { path: 'id_petugas', select: 'nama_petugas jabatan' },
];

// GET semua pemesanan (lengkap dengan detail pelanggan, film, petugas)
// Mendukung filter berdasarkan id_pelanggan / id_film + pagination
router.get('/', async (req, res) => {
  try {
    const { id_pelanggan, id_film, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (id_pelanggan) filter.id_pelanggan = id_pelanggan;
    if (id_film) filter.id_film = id_film;

    const pemesanan = await Pemesanan.find(filter)
      .populate(populateOptions)
      .sort('-tanggal_nonton')
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Pemesanan.countDocuments(filter);

    res.status(200).json({
      total,
      page: Number(page),
      totalPage: Math.ceil(total / Number(limit)),
      data: pemesanan,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET pemesanan berdasarkan id
router.get('/:id', async (req, res) => {
  try {
    const pemesanan = await Pemesanan.findById(req.params.id).populate(populateOptions);
    if (!pemesanan) return res.status(404).json({ message: 'Pemesanan tidak ditemukan' });
    res.status(200).json(pemesanan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST tambah pemesanan baru
router.post('/', async (req, res) => {
  try {
    const pemesanan = new Pemesanan(req.body);
    let newPemesanan = await pemesanan.save();
    newPemesanan = await newPemesanan.populate(populateOptions);
    res.status(201).json(newPemesanan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update pemesanan
router.put('/:id', async (req, res) => {
  try {
    const updated = await Pemesanan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(populateOptions);
    if (!updated) return res.status(404).json({ message: 'Pemesanan tidak ditemukan' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE pemesanan
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Pemesanan.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Pemesanan tidak ditemukan' });
    res.status(200).json({ message: 'Pemesanan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
