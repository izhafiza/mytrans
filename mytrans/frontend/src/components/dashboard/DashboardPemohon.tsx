import { useNavigate } from 'react-router-dom'
import type { Booking, BookingStatus } from '../../types'
import StatCard from './StatCard'

// ─── Types ───────────────────────────────────────────────────────────────────

interface DashboardPemohonData {
  jumlah_semua: number
  aktif: number
  bulan_ini: number
  terbaru: Booking[]
  akan_datang: Booking[]
}

interface Props {
  data: DashboardPemohonData
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<BookingStatus, string> = {
  menunggu_penyelia:    'Menunggu Penyelia',
  menunggu_pegawai:     'Menunggu Pegawai',
  menunggu_pengesahan:  'Menunggu Pengesahan',
  disahkan:             'Disahkan',
  ditolak:              'Ditolak',
  dibatalkan:           'Dibatalkan',
}

const STATUS_COLOR: Record<BookingStatus, string> = {
  menunggu_penyelia:    'bg-yellow-100 text-yellow-700',
  menunggu_pegawai:     'bg-blue-100 text-blue-700',
  menunggu_pengesahan:  'bg-purple-100 text-purple-700',
  disahkan:             'bg-green-100 text-green-700',
  ditolak:              'bg-red-100 text-red-700',
  dibatalkan:           'bg-gray-100 text-gray-600',
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOR[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ms-MY', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function DashboardPemohon({ data }: Props) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Kad Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Jumlah Tempahan"
          value={data.jumlah_semua}
          subtitle="Semua masa"
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          title="Tempahan Aktif"
          value={data.aktif}
          subtitle="Dalam proses kelulusan"
          color="yellow"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="Tempahan Bulan Ini"
          value={data.bulan_ini}
          subtitle={new Date().toLocaleDateString('ms-MY', { month: 'long', year: 'numeric' })}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
      </div>

      {/* Tempahan Terbaru */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Tempahan Terbaru</h2>
          <button
            onClick={() => navigate('/bookings')}
            className="text-sm text-blue-600 hover:underline"
          >
            Lihat semua
          </button>
        </div>
        {data.terbaru.length === 0 ? (
          <p className="px-5 py-6 text-sm text-gray-400 text-center">Tiada rekod tempahan.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.terbaru.map((b) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{b.destinasi}</p>
                  <p className="text-xs text-gray-400">{formatDate(b.tarikh_mula)} — {b.jenis_kenderaan}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tempahan Akan Datang */}
      {data.akan_datang.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Tempahan Akan Datang</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {data.akan_datang.map((b) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{b.destinasi}</p>
                  <p className="text-xs text-gray-400">{formatDate(b.tarikh_mula)} — {formatDate(b.tarikh_tamat)}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
