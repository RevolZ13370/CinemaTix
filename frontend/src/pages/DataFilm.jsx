import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Search, X, Clapperboard } from 'lucide-react'
import Swal from 'sweetalert2'
import api from '../api/axios'

const initialForm = { judul: '', genre: '', sutradara: '', durasi_menit: '', harga: '' }

function DataFilm() {
  const [filmList, setFilmList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const fetchFilm = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/film', {
        params: { judul: searchTerm, page, limit: 8 },
      })
      setFilmList(res.data.data)
      setTotalPage(res.data.totalPage)
      setTotal(res.data.total)
    } catch (error) {
      Swal.fire('Gagal memuat data', error.response?.data?.message || error.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [searchTerm, page])

  useEffect(() => {
    fetchFilm()
  }, [fetchFilm])

  // Debounce search: reset ke page 1 tiap kali searchTerm berubah
  useEffect(() => {
    const timer = setTimeout(() => setPage(1), 400)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const openAddModal = () => {
    setEditingId(null)
    setFormData(initialForm)
    setShowModal(true)
  }

  const openEditModal = (film) => {
    setEditingId(film._id)
    setFormData({
      judul: film.judul,
      genre: film.genre,
      sutradara: film.sutradara,
      durasi_menit: film.durasi_menit,
      harga: film.harga,
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setFormData(initialForm)
    setEditingId(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...formData,
      durasi_menit: Number(formData.durasi_menit),
      harga: Number(formData.harga),
    }

    try {
      if (editingId) {
        await api.put(`/film/${editingId}`, payload)
        Swal.fire({ title: 'Berhasil diupdate', icon: 'success', timer: 1200, showConfirmButton: false })
      } else {
        await api.post('/film', payload)
        Swal.fire({ title: 'Film berhasil ditambahkan', icon: 'success', timer: 1200, showConfirmButton: false })
      }
      closeModal()
      fetchFilm()
    } catch (error) {
      Swal.fire('Gagal menyimpan', error.response?.data?.message || error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (film) => {
    Swal.fire({
      title: `Hapus "${film.judul}"?`,
      text: 'Data yang sudah dihapus tidak bisa dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, hapus',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/film/${film._id}`)
          Swal.fire({ title: 'Film dihapus', icon: 'success', timer: 1200, showConfirmButton: false })
          fetchFilm()
        } catch (error) {
          Swal.fire('Gagal menghapus', error.response?.data?.message || error.message, 'error')
        }
      }
    })
  }

  const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Clapperboard size={26} /> Data Film
          </h1>
          <p className="text-gray-500 text-sm mt-1">Kelola katalog film yang sedang tayang</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={18} /> Tambah Film
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari judul film..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left border-b">
            <tr>
              <th className="px-5 py-3 font-semibold">Judul</th>
              <th className="px-5 py-3 font-semibold">Genre</th>
              <th className="px-5 py-3 font-semibold">Sutradara</th>
              <th className="px-5 py-3 font-semibold">Durasi</th>
              <th className="px-5 py-3 font-semibold">Harga</th>
              <th className="px-5 py-3 font-semibold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">
                  Memuat data...
                </td>
              </tr>
            ) : filmList.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">
                  Tidak ada film ditemukan
                </td>
              </tr>
            ) : (
              filmList.map((film) => (
                <tr key={film._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{film.judul}</td>
                  <td className="px-5 py-3">
                    <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
                      {film.genre}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{film.sutradara}</td>
                  <td className="px-5 py-3 text-gray-600">{film.durasi_menit} menit</td>
                  <td className="px-5 py-3 text-gray-600">{formatRupiah(film.harga)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(film)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(film)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <span>
            Total {total} film — Halaman {page} dari {totalPage}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
            >
              Sebelumnya
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPage, p + 1))}
              disabled={page === totalPage}
              className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">
                {editingId ? 'Edit Film' : 'Tambah Film'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Film</label>
                <input
                  type="text" name="judul" value={formData.judul} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                <input
                  type="text" name="genre" value={formData.genre} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sutradara</label>
                <input
                  type="text" name="sutradara" value={formData.sutradara} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durasi (menit)</label>
                  <input
                    type="number" name="durasi_menit" value={formData.durasi_menit} onChange={handleChange} required min="1"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                  <input
                    type="number" name="harga" value={formData.harga} onChange={handleChange} required min="0"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Update Film' : 'Simpan Film'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataFilm