import { Navigate, type ReactNode } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
  /** Senarai nama peranan yang dibenarkan. Tiada nilai = semua peranan dibenarkan. */
  roles?: string[]
}

/**
 * Komponen ProtectedRoute — redirect ke log masuk jika tiada sesi.
 * Boleh juga semak peranan tertentu dengan prop roles.
 */
export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && user && !roles.includes(user.role.name)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">Akses Ditolak</h2>
          <p className="text-gray-500 mt-2">
            Anda tidak mempunyai kebenaran untuk melihat halaman ini.
          </p>
          <Navigate to="/dashboard" replace />
        </div>
      </div>
    )
  }

  return <>{children}</>
}
