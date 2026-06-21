const express = require('express');
const router = express.Router();
const Pelanggan = require('../models/Pelanggan');

// GET semua pelanggan (search nama/email + pagination)
router.get('/', async (req, res) => {
  try {
    const { nama, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (nama) {
      filter.$or = [
        { nama_pelanggan: { $regex: nama, $options: 'i' } },
        { email: { $regex: nama, $options: 'i' } },
      ];
    }

    const pelanggan = await Pelanggan.find(filter)
      .sort('-tanggal_daftar')
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Pelanggan.countDocuments(filter);

    res.status(200).json({
      total,
      page: Number(page),
      totalPage: Math.ceil(total / Number(limit)),
      data: pelanggan,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET pelanggan berdasarkan id
router.get('/:id', async (req, res) => {
  try {
    const pelanggan = await Pelanggan.findById(req.params.id);
    if (!pelanggan) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.status(200).json(pelanggan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST tambah pelanggan (dipakai juga untuk fitur register)
router.post('/', async (req, res) => {
  try {
    const pelanggan = new Pelanggan(req.body);
    const newPelanggan = await pelanggan.save();
    res.status(201).json(newPelanggan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update pelanggan
router.put('/:id', async (req, res) => {
  try {
    const updated = await Pelanggan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE pelanggan
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Pelanggan.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.status(200).json({ message: 'Pelanggan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
