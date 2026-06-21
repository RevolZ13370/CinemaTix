import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import DataFilm from './pages/DataFilm'
import DataPelanggan from './pages/DataPelanggan'
import DataPetugas from './pages/DataPetugas'
import DataPemesanan from './pages/DataPemesanan'

function App() {
  return (
    <Routes>
      {/* Halaman publik */}
      <Route path="/login" element={<Login />} />

      {/* Halaman dashboard - dilindungi ProtectedRoute */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/film" element={<DataFilm />} />
          <Route path="/pelanggan" element={<DataPelanggan />} />
          <Route path="/petugas" element={<DataPetugas />} />
          <Route path="/pemesanan" element={<DataPemesanan />} />
        </Route>
      </Route>

      {/* Redirect default */}
      <Route path="/" element={<Navigate to="/film" replace />} />
      <Route path="*" element={<Navigate to="/film" replace />} />
    </Routes>
  )
}

export default App