const express = require('express');
const router = express.Router();
const Petugas = require('../models/Petugas');

// GET semua petugas
router.get('/', async (req, res) => {
  try {
    const petugas = await Petugas.find().sort('nama_petugas');
    res.status(200).json(petugas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET petugas berdasarkan id
router.get('/:id', async (req, res) => {
  try {
    const petugas = await Petugas.findById(req.params.id);
    if (!petugas) return res.status(404).json({ message: 'Petugas tidak ditemukan' });
    res.status(200).json(petugas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST tambah petugas
router.post('/', async (req, res) => {
  try {
    const petugas = new Petugas(req.body);
    const newPetugas = await petugas.save();
    res.status(201).json(newPetugas);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST login petugas (dipakai untuk halaman Login admin)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const petugas = await Petugas.findOne({ username, password });
    if (!petugas) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }
    res.status(200).json({ message: 'Login berhasil', data: petugas });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update petugas
router.put('/:id', async (req, res) => {
  try {
    const updated = await Petugas.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Petugas tidak ditemukan' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE petugas
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Petugas.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Petugas tidak ditemukan' });
    res.status(200).json({ message: 'Petugas berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
