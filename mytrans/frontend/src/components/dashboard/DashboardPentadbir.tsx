import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import StatCard from './StatCard'

// ─── Types ───────────────────────────────────────────────────────────────────

interface FleetStats {
  tersedia: number
  dalam_perjalanan: number
  penyelenggaraan: number
}

interface StatistikBulanan {
  bulan: string
  jumlah: number
}

interface TopKenderaan {
  kenderaan: string
  jumlah_guna: number
}

interface DashboardPentadbirData {
  pengguna_aktif: Record<string, number>
  tempahan_bulan_ini: number
  tempahan_tahun_ini: number
  fleet: FleetStats
  statistik_bulanan: StatistikBulanan[]
  top_kenderaan: TopKenderaan[]
}

interface Props {
  data: DashboardPentadbirData
}

const ROLE_LABEL: Record<string, string> = {
  pemohon:            'Pemohon',
  penyelia:           'Penyelia',
  pegawai_kenderaan:  'Pegawai Kenderaan',
  pentadbir:          'Pentadbir',
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function DashboardPentadbir({ data }: Props) {
  const jumlahPengguna = Object.values(data.pengguna_aktif).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-6">
      {/* Kad Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Jumlah Pengguna Aktif"
          value={jumlahPengguna}
          subtitle="Semua peranan"
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          title="Tempahan Bulan Ini"
          value={data.tempahan_bulan_ini}
          subtitle={new Date().toLocaleDateString('ms-MY', { month: 'long', year: 'numeric' })}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          title="Tempahan Tahun Ini"
          value={data.tempahan_tahun_ini}
          subtitle={new Date().getFullYear().toString()}
          color="purple"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      {/* Carta Bar — Statistik Bulanan */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Tempahan 6 Bulan Lepas</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.statistik_bulanan} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="bulan"
              tick={{ fontSize: 12, fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
              cursor={{ fill: '#f3f4f6' }}
              formatter={(value: number) => [value, 'Tempahan']}
            />
            <Bar dataKey="jumlah" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Dua kolum bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Kenderaan */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Top 5 Kenderaan (Bulan Ini)</h2>
          </div>
          {data.top_kenderaan.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">Tiada data bulan ini.</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {data.top_kenderaan.map((k, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-gray-800 truncate">{k.kenderaan}</span>
                  <span className="text-sm font-semibold text-blue-700">{k.jumlah_guna}x</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Fleet & Pengguna mengikut Peranan */}
        <div className="space-y-4">
          {/* Status Fleet */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Status Fleet Kenderaan</h2>
            </div>
            <div className="grid grid-cols-3 divide-x divide-gray-100">
              <div className="p-4 text-center">
                <p className="text-xl font-bold text-green-600">{data.fleet.tersedia}</p>
                <p className="text-xs text-gray-500 mt-0.5">Tersedia</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xl font-bold text-blue-600">{data.fleet.dalam_perjalanan}</p>
                <p className="text-xs text-gray-500 mt-0.5">Dalam Perjalanan</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xl font-bold text-yellow-600">{data.fleet.penyelenggaraan}</p>
                <p className="text-xs text-gray-500 mt-0.5">Penyelenggaraan</p>
              </div>
            </div>
          </div>

          {/* Pengguna mengikut Peranan */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Pengguna Aktif Mengikut Peranan</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {Object.entries(data.pengguna_aktif).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between px-5 py-2.5">
                  <span className="text-sm text-gray-700">{ROLE_LABEL[role] ?? role}</span>
                  <span className="text-sm font-semibold text-gray-900">{count}</span>
                </div>
              ))}
              {Object.keys(data.pengguna_aktif).length === 0 && (
                <p className="px-5 py-4 text-sm text-gray-400 text-center">Tiada data.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
