import { useState, useEffect } from 'react'
import type { User, UserRole } from '../../types'
import axiosInstance from '../../lib/axios'

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserDetailData {
  user: User
  total_bookings: number
  active_bookings: number
}

interface UserDetailProps {
  userId: number
  onClose: () => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ROLE_BADGE: Record<UserRole, string> = {
  pemohon:           'bg-blue-100 text-blue-700 ring-1 ring-blue-200',
  penyelia:          'bg-green-100 text-green-700 ring-1 ring-green-200',
  pegawai_kenderaan: 'bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200',
  pentadbir:         'bg-purple-100 text-purple-700 ring-1 ring-purple-200',
}

const ROLE_DISPLAY: Record<UserRole, string> = {
  pemohon:           'Pemohon',
  penyelia:          'Penyelia Jabatan',
  pegawai_kenderaan: 'Pegawai Kenderaan',
  pentadbir:         'Pentadbir',
}

function formatDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('ms-MY', {
    day:   'numeric',
    month: 'long',
    year:  'numeric',
  })
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('')
}

// ─── Komponen ─────────────────────────────────────────────────────────────────

/**
 * UserDetail — modal paparan butiran pengguna termasuk statistik tempahan.
 */
export default function UserDetail({ userId, onClose }: UserDetailProps) {
  const [data, setData]       = useState<UserDetailData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    setIsLoading(true)
    setError(null)
    axiosInstance.get<UserDetailData>(`/users/${userId}`)
      .then((res) => setData(res.data))
      .catch(() => setError('Gagal memuatkan maklumat pengguna.'))
      .finally(() => setIsLoading(false))
  }, [userId])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Butiran Pengguna</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Tutup"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">

          {/* Loading */}
          {isLoading && (
            <div className="space-y-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-200" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-gray-200 rounded w-40" />
                  <div className="h-4 bg-gray-100 rounded w-56" />
                </div>
              </div>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-100 rounded" />
              ))}
            </div>
          )}

          {/* Error */}
          {!isLoading && error && (
            <div className="text-center py-8">
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}

          {/* Data */}
          {!isLoading && data && (() => {
            const { user, total_bookings, active_bookings } = data
            const roleName = user.role.name as UserRole
            return (
              <>
                {/* Avatar + nama */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <span className="text-xl font-bold text-blue-600">{getInitials(user.name)}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGE[roleName]}`}>
                        {ROLE_DISPLAY[roleName]}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.is_active
                          ? 'bg-green-100 text-green-700 ring-1 ring-green-200'
                          : 'bg-red-100 text-red-700 ring-1 ring-red-200'
                      }`}>
                        {user.is_active ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Maklumat */}
                <div className="bg-gray-50 rounded-lg divide-y divide-gray-200 mb-5">
                  <InfoRow label="Jabatan"      value={user.jabatan} />
                  <InfoRow label="Peranan"      value={ROLE_DISPLAY[roleName]} />
                  <InfoRow label="Tarikh Daftar" value={formatDate(user.created_at)} />
                </div>

                {/* Statistik tempahan */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">Statistik Tempahan</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-blue-600">{total_bookings}</p>
                      <p className="text-xs text-blue-500 mt-1">Jumlah Tempahan</p>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-amber-600">{active_bookings}</p>
                      <p className="text-xs text-amber-500 mt-1">Tempahan Aktif</p>
                    </div>
                  </div>
                </div>
              </>
            )
          })()}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center px-4 py-2.5">
      <span className="text-sm text-gray-500 w-36 shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}
