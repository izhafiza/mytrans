import { useNavigate } from 'react-router-dom'
import type { Booking } from '../../types'
import StatCard from './StatCard'

// ─── Types ───────────────────────────────────────────────────────────────────

interface DashboardPenyeliaData {
  menunggu_kelulusan: number
  diluluskan_minggu_ini: number
  ditolak_minggu_ini: number
  senarai_menunggu: Booking[]
}

interface Props {
  data: DashboardPenyeliaData
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ms-MY', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function DashboardPenyelia({ data }: Props) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Kad Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Menunggu Kelulusan"
          value={data.menunggu_kelulusan}
          subtitle="Perlu tindakan segera"
          color={data.menunggu_kelulusan > 0 ? 'red' : 'gray'}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          }
        />
        <StatCard
          title="Diluluskan Minggu Ini"
          value={data.diluluskan_minggu_ini}
          subtitle="7 hari lepas"
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M5 13l4 4L19 7" />
            </svg>
          }
        />
        <StatCard
          title="Ditolak Minggu Ini"
          value={data.ditolak_minggu_ini}
          subtitle="7 hari lepas"
          color="yellow"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M6 18L18 6M6 6l12 12" />
            </svg>
          }
        />
      </div>

      {/* Senarai Menunggu Kelulusan */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">
            Tempahan Menunggu Kelulusan
            {data.menunggu_kelulusan > 0 && (
              <span className="ml-2 text-xs font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                {data.menunggu_kelulusan}
              </span>
            )}
          </h2>
          <button
            onClick={() => navigate('/bookings')}
            className="text-sm text-blue-600 hover:underline"
          >
            Lihat semua
          </button>
        </div>

        {data.senarai_menunggu.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-400 text-center">
            Tiada tempahan menunggu kelulusan. ✓
          </p>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.senarai_menunggu.map((b) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{b.destinasi}</p>
                  <p className="text-xs text-gray-400">
                    {b.user?.name ?? '—'} · {b.user?.jabatan ?? '—'} · {formatDate(b.tarikh_mula)}
                  </p>
                </div>
                <button
                  onClick={() => navigate('/bookings')}
                  className="ml-3 flex-shrink-0 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg"
                >
                  Semak
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
