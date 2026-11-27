import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../lib/axios'
import DashboardPemohon from '../components/dashboard/DashboardPemohon'
import DashboardPenyelia from '../components/dashboard/DashboardPenyelia'
import DashboardPegawaiKenderaan from '../components/dashboard/DashboardPegawaiKenderaan'
import DashboardPentadbir from '../components/dashboard/DashboardPentadbir'

const ROLE_LABELS: Record<string, string> = {
  pemohon:            'Pemohon',
  penyelia:           'Penyelia Jabatan',
  pegawai_kenderaan:  'Pegawai Kenderaan',
  pentadbir:          'Pentadbir Sistem',
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 h-24" />
        ))}
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-5 h-48" />
      <div className="rounded-xl border border-gray-200 bg-white p-5 h-32" />
    </div>
  )
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setIsLoading(true)
    setError(null)

    axiosInstance
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Gagal memuatkan data dashboard. Sila cuba semula.'))
      .finally(() => setIsLoading(false))
  }, [])

  const roleName = user?.role?.name ?? ''

  return (
    <Layout>
      <div>
        {/* Pengepala */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Selamat datang,{' '}
            <span className="font-medium text-gray-700">{user?.name}</span>
            {' '}—{' '}
            <span className="text-gray-600">{ROLE_LABELS[roleName] ?? roleName}</span>
          </p>
        </div>

        {/* Kandungan Dashboard */}
        {isLoading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">
            {error}
          </div>
        ) : data && (
          <>
            {roleName === 'pemohon' && <DashboardPemohon data={data} />}
            {roleName === 'penyelia' && <DashboardPenyelia data={data} />}
            {roleName === 'pegawai_kenderaan' && <DashboardPegawaiKenderaan data={data} />}
            {roleName === 'pentadbir' && <DashboardPentadbir data={data} />}
          </>
        )}
      </div>
    </Layout>
  )
}
