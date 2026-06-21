import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const petugas = localStorage.getItem('petugas')

  if (!petugas) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute