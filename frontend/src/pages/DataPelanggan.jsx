import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Search, X, Users } from 'lucide-react'
import Swal from 'sweetalert2'
import api from '../api/axios'

const initialForm = { nama_pelanggan: '', email: '', nomor_hp: '' }

function DataPelanggan() {
  const [pelangganList, setPelangganList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const fetchPelanggan = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/pelanggan', {
        params: { nama: searchTerm, page, limit: 8 },
      })
      setPelangganList(res.data.data)
      setTotalPage(res.data.totalPage)
      setTotal(res.data.total)
    } catch (error) {
      Swal.fire('Gagal memuat data', error.response?.data?.message || error.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [searchTerm, page])

  useEffect(() => {
    fetchPelanggan()
  }, [fetchPelanggan])

  useEffect(() => {
    const timer = setTimeout(() => setPage(1), 400)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const openAddModal = () => {
    setEditingId(null)
    setFormData(initialForm)
    setShowModal(true)
  }

  const openEditModal = (pelanggan) => {
    setEditingId(pelanggan._id)
    setFormData({
      nama_pelanggan: pelanggan.nama_pelanggan,
      email: pelanggan.email,
      nomor_hp: pelanggan.nomor_hp,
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
        await api.put(`/pelanggan/${editingId}`, formData)
        Swal.fire({ title: 'Berhasil diupdate', icon: 'success', timer: 1200, showConfirmButton: false })
      } else {
        await api.post('/pelanggan', formData)
        Swal.fire({ title: 'Pelanggan berhasil ditambahkan', icon: 'success', timer: 1200, showConfirmButton: false })
      }
      closeModal()
      fetchPelanggan()
    } catch (error) {
      Swal.fire('Gagal menyimpan', error.response?.data?.message || error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (pelanggan) => {
    Swal.fire({
      title: `Hapus "${pelanggan.nama_pelanggan}"?`,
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
          await api.delete(`/pelanggan/${pelanggan._id}`)
          Swal.fire({ title: 'Pelanggan dihapus', icon: 'success', timer: 1200, showConfirmButton: false })
          fetchPelanggan()
        } catch (error) {
          Swal.fire('Gagal menghapus', error.response?.data?.message || error.message, 'error')
        }
      }
    })
  }

  const formatTanggal = (tgl) =>
    new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(tgl))

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Users size={26} /> Data Pelanggan
          </h1>
          <p className="text-gray-500 text-sm mt-1">Kelola data anggota/penonton terdaftar</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={18} /> Tambah Pelanggan
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari nama atau email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left border-b">
            <tr>
              <th className="px-5 py-3 font-semibold">Nama</th>
              <th className="px-5 py-3 font-semibold">Email</th>
              <th className="px-5 py-3 font-semibold">No. HP</th>
              <th className="px-5 py-3 font-semibold">Tanggal Daftar</th>
              <th className="px-5 py-3 font-semibold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-400">
                  Memuat data...
                </td>
              </tr>
            ) : pelangganList.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-400">
                  Tidak ada pelanggan ditemukan
                </td>
              </tr>
            ) : (
              pelangganList.map((pelanggan) => (
                <tr key={pelanggan._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{pelanggan.nama_pelanggan}</td>
                  <td className="px-5 py-3 text-gray-600">{pelanggan.email}</td>
                  <td className="px-5 py-3 text-gray-600">{pelanggan.nomor_hp}</td>
                  <td className="px-5 py-3 text-gray-600">{formatTanggal(pelanggan.tanggal_daftar)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(pelanggan)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(pelanggan)}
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
            Total {total} pelanggan — Halaman {page} dari {totalPage}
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
                {editingId ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggan</label>
                <input
                  type="text" name="nama_pelanggan" value={formData.nama_pelanggan} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email" name="email" value={formData.email} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor HP</label>
                <input
                  type="tel" name="nomor_hp" value={formData.nomor_hp} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Update Pelanggan' : 'Simpan Pelanggan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataPelanggan