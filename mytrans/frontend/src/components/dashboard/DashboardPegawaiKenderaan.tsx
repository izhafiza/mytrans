import { useNavigate } from 'react-router-dom'
import type { Booking } from '../../types'
import StatCard from './StatCard'

// ─── Types ───────────────────────────────────────────────────────────────────

interface FleetStats {
  tersedia: number
  dalam_perjalanan: number
  penyelenggaraan: number
}

interface DriverStats {
  tersedia: number
  sedang_bertugas: number
}

interface DashboardPegawaiKenderaanData {
  kenderaan: FleetStats
  menunggu_assignment: number
  pemandu: DriverStats
  perjalanan_hari_ini: Booking[]
}

interface Props {
  data: DashboardPegawaiKenderaanData
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short' })
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function DashboardPegawaiKenderaan({ data }: Props) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Baris 1 — Fleet Kenderaan */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Fleet Kenderaan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Tersedia"
            value={data.kenderaan.tersedia}
            subtitle="Sedia untuk ditugaskan"
            color="green"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M5 13l4 4L19 7" />
              </svg>
            }
          />
          <StatCard
            title="Dalam Perjalanan"
            value={data.kenderaan.dalam_perjalanan}
            subtitle="Sedang digunakan"
            color="blue"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <StatCard
            title="Penyelenggaraan"
            value={data.kenderaan.penyelenggaraan}
            subtitle="Dalam servis"
            color="yellow"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Baris 2 — Pemandu & Menunggu Assignment */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pemandu Tersedia"
          value={data.pemandu.tersedia}
          subtitle="Boleh ditugaskan"
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        />
        <StatCard
          title="Pemandu Bertugas"
          value={data.pemandu.sedang_bertugas}
          subtitle="Sedang dalam perjalanan"
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          title="Menunggu Assignment"
          value={data.menunggu_assignment}
          subtitle="Perlu assign kenderaan"
          color={data.menunggu_assignment > 0 ? 'red' : 'gray'}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Jadual Perjalanan Hari Ini */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">
            Perjalanan Hari Ini
            <span className="ml-2 text-xs text-gray-400">
              {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </h2>
          <button
            onClick={() => navigate('/bookings')}
            className="text-sm text-blue-600 hover:underline"
          >
            Lihat semua
          </button>
        </div>

        {data.perjalanan_hari_ini.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-400 text-center">Tiada perjalanan yang dijadualkan hari ini.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <th className="px-5 py-3">Masa</th>
                  <th className="px-5 py-3">Pemohon</th>
                  <th className="px-5 py-3">Destinasi</th>
                  <th className="px-5 py-3">Kenderaan</th>
                  <th className="px-5 py-3">Pemandu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.perjalanan_hari_ini.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-gray-700 whitespace-nowrap">
                      {formatDate(b.tarikh_mula)} {formatTime(b.tarikh_mula)}
                    </td>
                    <td className="px-5 py-3 text-gray-900">{b.user?.name ?? '—'}</td>
                    <td className="px-5 py-3 text-gray-700">{b.destinasi}</td>
                    <td className="px-5 py-3 text-gray-700">
                      {b.vehicle ? `${b.vehicle.plat_nombor} (${b.vehicle.jenis})` : '—'}
                    </td>
                    <td className="px-5 py-3 text-gray-700">{b.driver?.nama ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
