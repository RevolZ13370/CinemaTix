import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Clapperboard, Users, UserCog, Ticket, LogOut } from 'lucide-react'
import Swal from 'sweetalert2'

function Layout() {
  const navigate = useNavigate()
  const petugas = JSON.parse(localStorage.getItem('petugas') || 'null')

  const menuItems = [
    { to: '/film', label: 'Data Film', icon: Clapperboard },
    { to: '/pelanggan', label: 'Data Pelanggan', icon: Users },
    { to: '/petugas', label: 'Data Petugas', icon: UserCog },
    { to: '/pemesanan', label: 'Data Pemesanan', icon: Ticket },
  ]

  const handleLogout = () => {
    Swal.fire({
      title: 'Logout dari CinemaTix?',
      text: 'Kamu harus login ulang untuk mengakses dashboard.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, logout',
      cancelButtonText: 'Batal',
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('petugas')
        navigate('/login')
      }
    })
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col fixed h-screen">
        {/* Logo */}
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            CinemaTix <span>🎬</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">Admin Dashboard</p>
        </div>

        {/* Menu navigasi */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Info petugas login + logout */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shrink-0">
              {petugas?.nama_petugas?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div className="overflow-hidden">
              <p className="font-semibold text-sm truncate">
                {petugas?.nama_petugas || 'Petugas'}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {petugas?.jabatan || '-'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 mt-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors font-medium text-sm"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Konten halaman (Dashboard Film/Pelanggan/Petugas/Pemesanan) */}
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout