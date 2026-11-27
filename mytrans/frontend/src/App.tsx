import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import VehiclesPage from './pages/VehiclesPage'
import DriversPage from './pages/DriversPage'
import BookingsPage from './pages/BookingsPage'
import CalendarPage from './pages/CalendarPage'
import ScheduleListPage from './pages/ScheduleListPage'
import UsersPage from './pages/UsersPage'
import NotFoundPage from './pages/NotFoundPage'
import NotificationsPage from './pages/NotificationsPage'

/**
 * App.tsx — Titik masuk utama React.
 * Semua routes aplikasi Sistem Tempahan Kenderaan ditakrifkan di sini.
 *
 * Route structure:
 *   /login             — Halaman log masuk (public)
 *   /                  → redirect ke /dashboard
 *   /dashboard         — Dashboard (semua peranan, protected)
 *   /bookings          — Tempahan kenderaan (semua peranan, protected)
 *   /calendar          — Kalendar penggunaan (semua peranan, protected)
 *   /vehicles          — Pengurusan kenderaan (pegawai_kenderaan + pentadbir)
 *   /drivers           — Pengurusan pemandu (pegawai_kenderaan + pentadbir)
 *   /users             — Pengurusan pengguna (pentadbir sahaja)
 *   *                  — 404 Not Found
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected routes — semua pengguna log masuk */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <CalendarPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule"
            element={
              <ProtectedRoute>
                <ScheduleListPage />
              </ProtectedRoute>
            }
          />

          {/* Protected routes — semua peranan boleh lihat; CRUD hanya pegawai_kenderaan & pentadbir (dikuatkuasakan dalam halaman) */}
          <Route
            path="/vehicles"
            element={
              <ProtectedRoute>
                <VehiclesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/drivers"
            element={
              <ProtectedRoute roles={['pegawai_kenderaan', 'pentadbir']}>
                <DriversPage />
              </ProtectedRoute>
            }
          />

          {/* Protected routes — pentadbir sahaja */}
          <Route
            path="/users"
            element={
              <ProtectedRoute roles={['pentadbir']}>
                <UsersPage />
              </ProtectedRoute>
            }
          />

          {/* Notifikasi — semua pengguna log masuk */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
