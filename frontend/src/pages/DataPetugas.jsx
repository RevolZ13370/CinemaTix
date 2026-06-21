import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, X, UserCog, Eye, EyeOff } from 'lucide-react'
import Swal from 'sweetalert2'
import api from '../api/axios'

const initialForm = { nama_petugas: '', username: '', password: '', jabatan: '' }

function DataPetugas() {
  const [petugasList, setPetugasList] = useState([])
  const [loading, setLoading] = useState(true)

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  const fetchPetugas = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/petugas')
      setPetugasList(res.data)
    } catch (error) {
      Swal.fire('Gagal memuat data', error.response?.data?.message || error.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPetugas()
  }, [fetchPetugas])

  const openAddModal = () => {
    setEditingId(null)
    setFormData(initialForm)
    setShowPassword(false)
    setShowModal(true)
  }

  const openEditModal = (petugas) => {
    setEditingId(petugas._id)
    setFormData({
      nama_petugas: petugas.nama_petugas,
      username: petugas.username,
      password: '', // dikosongkan, diisi cuma kalau mau ganti
      jabatan: petugas.jabatan,
    })
    setShowPassword(false)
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
        // Saat edit, kalau field password dikosongkan, jangan ikut dikirim
        // supaya password lama di database tidak tertimpa jadi string kosong
        const payload = { ...formData }
        if (!payload.password) delete payload.password
        await api.put(`/petugas/${editingId}`, payload)
        Swal.fire({ title: 'Berhasil diupdate', icon: 'success', timer: 1200, showConfirmButton: false })
      } else {
        await api.post('/petugas', formData)
        Swal.fire({ title: 'Petugas berhasil ditambahkan', icon: 'success', timer: 1200, showConfirmButton: false })
      }
      closeModal()
      fetchPetugas()
    } catch (error) {
      Swal.fire('Gagal menyimpan', error.response?.data?.message || error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (petugas) => {
    Swal.fire({
      title: `Hapus "${petugas.nama_petugas}"?`,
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
          await api.delete(`/petugas/${petugas._id}`)
          Swal.fire({ title: 'Petugas dihapus', icon: 'success', timer: 1200, showConfirmButton: false })
          fetchPetugas()
        } catch (error) {
          Swal.fire('Gagal menghapus', error.response?.data?.message || error.message, 'error')
        }
      }
    })
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <UserCog size={26} /> Data Petugas
          </h1>
          <p className="text-gray-500 text-sm mt-1">Kelola akun admin/operator bioskop</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={18} /> Tambah Petugas
        </button>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left border-b">
            <tr>
              <th className="px-5 py-3 font-semibold">Nama</th>
              <th className="px-5 py-3 font-semibold">Username</th>
              <th className="px-5 py-3 font-semibold">Jabatan</th>
              <th className="px-5 py-3 font-semibold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-400">
                  Memuat data...
                </td>
              </tr>
            ) : petugasList.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-400">
                  Belum ada data petugas
                </td>
              </tr>
            ) : (
              petugasList.map((petugas) => (
                <tr key={petugas._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{petugas.nama_petugas}</td>
                  <td className="px-5 py-3 text-gray-600">{petugas.username}</td>
                  <td className="px-5 py-3">
                    <span className="bg-purple-100 text-purple-700 text-xs font-medium px-2.5 py-1 rounded-full">
                      {petugas.jabatan}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(petugas)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(petugas)}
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

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">
                {editingId ? 'Edit Petugas' : 'Tambah Petugas'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Petugas</label>
                <input
                  type="text" name="nama_petugas" value={formData.nama_petugas} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text" name="username" value={formData.username} onChange={handleChange} required
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password {editingId && <span className="text-gray-400 font-normal">(kosongkan jika tidak diubah)</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required={!editingId}
                    placeholder={editingId ? '••••••••' : 'Masukkan password'}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
                <input
                  type="text" name="jabatan" value={formData.jabatan} onChange={handleChange} required
                  placeholder="contoh: Manajer Bioskop, Staf Ticketing"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Update Petugas' : 'Simpan Petugas'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataPetugas