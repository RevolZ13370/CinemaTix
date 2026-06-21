import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, X, Ticket } from 'lucide-react'
import Swal from 'sweetalert2'
import api from '../api/axios'

const initialForm = {
  id_pelanggan: '',
  id_film: '',
  id_petugas: '',
  nomor_kursi: '',
  tanggal_nonton: '',
}

function DataPemesanan() {
  const [pemesananList, setPemesananList] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filterFilm, setFilterFilm] = useState('')

  // Data untuk dropdown form
  const [pelangganOptions, setPelangganOptions] = useState([])
  const [filmOptions, setFilmOptions] = useState([])
  const [petugasOptions, setPetugasOptions] = useState([])

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  // Ambil data dropdown sekali saat halaman dibuka
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [resPelanggan, resFilm, resPetugas] = await Promise.all([
          api.get('/pelanggan', { params: { limit: 1000 } }),
          api.get('/film', { params: { limit: 1000 } }),
          api.get('/petugas'),
        ])
        setPelangganOptions(resPelanggan.data.data)
        setFilmOptions(resFilm.data.data)
        setPetugasOptions(resPetugas.data)
      } catch (error) {
        Swal.fire('Gagal memuat data dropdown', error.response?.data?.message || error.message, 'error')
      }
    }
    fetchOptions()
  }, [])

  const fetchPemesanan = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/pemesanan', {
        params: { id_film: filterFilm || undefined, page, limit: 8 },
      })
      setPemesananList(res.data.data)
      setTotalPage(res.data.totalPage)
      setTotal(res.data.total)
    } catch (error) {
      Swal.fire('Gagal memuat data', error.response?.data?.message || error.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [filterFilm, page])

  useEffect(() => {
    fetchPemesanan()
  }, [fetchPemesanan])

  const openAddModal = () => {
    setEditingId(null)
    setFormData(initialForm)
    setShowModal(true)
  }

  const openEditModal = (pemesanan) => {
    setEditingId(pemesanan._id)
    setFormData({
      id_pelanggan: pemesanan.id_pelanggan?._id || '',
      id_film: pemesanan.id_film?._id || '',
      id_petugas: pemesanan.id_petugas?._id || '',
      nomor_kursi: pemesanan.nomor_kursi,
      tanggal_nonton: toDatetimeLocal(pemesanan.tanggal_nonton),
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

    try {
      if (editingId) {
        await api.put(`/pemesanan/${editingId}`, formData)
        Swal.fire({ title: 'Berhasil diupdate', icon: 'success', timer: 1200, showConfirmButton: false })
      } else {
        await api.post('/pemesanan', formData)
        Swal.fire({ title: 'Pemesanan berhasil ditambahkan', icon: 'success', timer: 1200, showConfirmButton: false })
      }
      closeModal()
      fetchPemesanan()
    } catch (error) {
      Swal.fire('Gagal menyimpan', error.response?.data?.message || error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (pemesanan) => {
    Swal.fire({
      title: `Hapus pemesanan kursi "${pemesanan.nomor_kursi}"?`,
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
          await api.delete(`/pemesanan/${pemesanan._id}`)
          Swal.fire({ title: 'Pemesanan dihapus', icon: 'success', timer: 1200, showConfirmButton: false })
          fetchPemesanan()
        } catch (error) {
          Swal.fire('Gagal menghapus', error.response?.data?.message || error.message, 'error')
        }
      }
    })
  }

  const formatTanggalJam = (tgl) =>
    new Intl.DateTimeFormat('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }).format(new Date(tgl))

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Ticket size={26} /> Data Pemesanan
          </h1>
          <p className="text-gray-500 text-sm mt-1">Riwayat transaksi pemesanan tiket</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={18} /> Tambah Pemesanan
        </button>
      </div>

      {/* Filter by film */}
      <div className="mb-4 max-w-xs">
        <select
          value={filterFilm}
          onChange={(e) => { setFilterFilm(e.target.value); setPage(1) }}
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Semua Film</option>
          {filmOptions.map((film) => (
            <option key={film._id} value={film._id}>{film.judul}</option>
          ))}
        </select>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left border-b">
            <tr>
              <th className="px-5 py-3 font-semibold">Pelanggan</th>
              <th className="px-5 py-3 font-semibold">Film</th>
              <th className="px-5 py-3 font-semibold">Kursi</th>
              <th className="px-5 py-3 font-semibold">Tanggal Nonton</th>
              <th className="px-5 py-3 font-semibold">Petugas</th>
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
            ) : pemesananList.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">
                  Tidak ada pemesanan ditemukan
                </td>
              </tr>
            ) : (
              pemesananList.map((pesan) => (
                <tr key={pesan._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-800">{pesan.id_pelanggan?.nama_pelanggan || '-'}</p>
                    <p className="text-xs text-gray-400">{pesan.id_pelanggan?.email || ''}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{pesan.id_film?.judul || '-'}</td>
                  <td className="px-5 py-3">
                    <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">
                      {pesan.nomor_kursi}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{formatTanggalJam(pesan.tanggal_nonton)}</td>
                  <td className="px-5 py-3 text-gray-600">{pesan.id_petugas?.nama_petugas || '-'}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(pesan)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(pesan)}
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
            Total {total} pemesanan — Halaman {page} dari {totalPage}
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
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">
                {editingId ? 'Edit Pemesanan' : 'Tambah Pemesanan'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pelanggan</label>
                <select
                  name="id_pelanggan" value={formData.id_pelanggan} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="" disabled>Pilih pelanggan</option>
                  {pelangganOptions.map((p) => (
                    <option key={p._id} value={p._id}>{p.nama_pelanggan}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Film</label>
                <select
                  name="id_film" value={formData.id_film} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="" disabled>Pilih film</option>
                  {filmOptions.map((f) => (
                    <option key={f._id} value={f._id}>{f.judul}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Petugas</label>
                <select
                  name="id_petugas" value={formData.id_petugas} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="" disabled>Pilih petugas</option>
                  {petugasOptions.map((pt) => (
                    <option key={pt._id} value={pt._id}>{pt.nama_petugas}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Kursi</label>
                  <input
                    type="text" name="nomor_kursi" value={formData.nomor_kursi} onChange={handleChange} required
                    placeholder="contoh: A1"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jadwal Nonton</label>
                  <input
                    type="datetime-local" name="tanggal_nonton" value={formData.tanggal_nonton} onChange={handleChange} required
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Update Pemesanan' : 'Simpan Pemesanan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// Helper: convert ISO date string -> format "YYYY-MM-DDTHH:mm" yang dibutuhkan input datetime-local
function toDatetimeLocal(isoString) {
  const date = new Date(isoString)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default DataPemesanan