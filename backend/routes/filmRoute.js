const express = require('express');
const router = express.Router();
const Film = require('../models/Film');

// GET semua film
// Mendukung search (?judul=) + filter genre (?genre=) + sorting (?sort=harga) + pagination (?page=&limit=)
router.get('/', async (req, res) => {
  try {
    const { judul, genre, sort, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (judul) filter.judul = { $regex: judul, $options: 'i' };
    if (genre) filter.genre = { $regex: genre, $options: 'i' };

    const sortOption = sort ? sort.split(',').join(' ') : '-createdAt';

    const film = await Film.find(filter)
      .sort(sortOption)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Film.countDocuments(filter);

    res.status(200).json({
      total,
      page: Number(page),
      totalPage: Math.ceil(total / Number(limit)),
      data: film,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET film berdasarkan id
router.get('/:id', async (req, res) => {
  try {
    const film = await Film.findById(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film tidak ditemukan' });
    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST tambah film baru
router.post('/', async (req, res) => {
  try {
    const film = new Film(req.body);
    const newFilm = await film.save();
    res.status(201).json(newFilm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update film
router.put('/:id', async (req, res) => {
  try {
    const updatedFilm = await Film.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedFilm) return res.status(404).json({ message: 'Film tidak ditemukan' });
    res.status(200).json(updatedFilm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE film
router.delete('/:id', async (req, res) => {
  try {
    const deletedFilm = await Film.findByIdAndDelete(req.params.id);
    if (!deletedFilm) return res.status(404).json({ message: 'Film tidak ditemukan' });
    res.status(200).json({ message: 'Film berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
