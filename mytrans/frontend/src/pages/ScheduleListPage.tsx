import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import axiosInstance from '../lib/axios'
import type { Vehicle, BookingStatus } from '../types'

// ─── Jenis Data ────────────────────────────────────────────────────────────────

interface ScheduleBooking {
  id: number
  user?: { name: string; jabatan: string }
  vehicle?: { plat_nombor: string; jenis: string }
  driver?: { nama: string }
  tarikh_mula: string
  tarikh_tamat: string
  destinasi: string
  tujuan: string
  bilangan_penumpang: number
  status: BookingStatus
}

interface PaginatedResponse {
  data: ScheduleBooking[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<BookingStatus, string> = {
  menunggu_penyelia:    'Menunggu Penyelia',
  menunggu_pegawai:     'Menunggu Pegawai',
  menunggu_pengesahan:  'Menunggu Pengesahan',
  disahkan:             'Disahkan',
  ditolak:              'Ditolak',
  dibatalkan:           'Dibatalkan',
}

const STATUS_BADGE: Record<BookingStatus, string> = {
  menunggu_penyelia:    'bg-purple-100 text-purple-800',
  menunggu_pegawai:     'bg-blue-100 text-blue-800',
  menunggu_pengesahan:  'bg-yellow-100 text-yellow-800',
  disahkan:             'bg-green-100 text-green-800',
  ditolak:              'bg-red-100 text-red-800',
  dibatalkan:           'bg-gray-100 text-gray-600',
}

const ALL_STATUSES: BookingStatus[] = [
  'menunggu_penyelia', 'menunggu_pegawai', 'menunggu_pengesahan',
  'disahkan', 'ditolak', 'dibatalkan',
]

function formatDT(dt: string): string {
  if (!dt) return '-'
  return new Date(dt).toLocaleString('ms-MY', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ─── Komponen ──────────────────────────────────────────────────────────────────

/**
 * ScheduleListPage — halaman jadual/senarai tempahan kenderaan.
 * Menyediakan penapis, pagination, dan eksport PDF/Excel.
 */
export default function ScheduleListPage() {
  const [bookings, setBookings]     = useState<ScheduleBooking[]>([])
  const [vehicles, setVehicles]     = useState<Vehicle[]>([])
  const [loading, setLoading]       = useState(true)
  const [exportLoading, setExportLoading] = useState<'pdf' | 'excel' | null>(null)
  const [error, setError]           = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage]     = useState(1)
  const [total, setTotal]           = useState(0)

  // ─── State penapis ───────────────────────────────────────────────────────────

  const [filterFrom, setFilterFrom]       = useState('')
  const [filterTo, setFilterTo]           = useState('')
  const [filterVehicle, setFilterVehicle] = useState('')
  const [filterJabatan, setFilterJabatan] = useState('')
  const [filterStatus, setFilterStatus]   = useState<BookingStatus | ''>('')
  const [search, setSearch]               = useState('')
  const [searchInput, setSearchInput]     = useState('')

  // ─── Muat senarai kenderaan ──────────────────────────────────────────────────

  useEffect(() => {
    axiosInstance.get('/vehicles')
      .then(res => setVehicles(res.data))
      .catch(() => { /* gagal tidak kritikal */ })
  }, [])

  // ─── Bina params penapis ─────────────────────────────────────────────────────

  const buildParams = useCallback((page = 1) => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (filterFrom)    params.set('from',       filterFrom)
    if (filterTo)      params.set('to',         filterTo)
    if (filterVehicle) params.set('vehicle_id', filterVehicle)
    if (filterJabatan) params.set('jabatan',    filterJabatan)
    if (filterStatus)  params.set('status',     filterStatus)
    if (search)        params.set('search',     search)
    return params.toString()
  }, [filterFrom, filterTo, filterVehicle, filterJabatan, filterStatus, search])

  // ─── Muat senarai tempahan ───────────────────────────────────────────────────

  const fetchBookings = useCallback(async (page = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await axiosInstance.get<PaginatedResponse>(
        `/schedule/list?${buildParams(page)}`
      )
      setBookings(res.data.data)
      setCurrentPage(res.data.current_page)
      setLastPage(res.data.last_page)
      setTotal(res.data.total)
    } catch {
      setError('Gagal memuatkan senarai jadual. Sila cuba semula.')
    } finally {
      setLoading(false)
    }
  }, [buildParams])

  useEffect(() => {
    fetchBookings(1)
  }, [fetchBookings])

  // ─── Eksport PDF ─────────────────────────────────────────────────────────────

  async function handleExportPdf() {
    setExportLoading('pdf')
    try {
      const res = await axiosInstance.get(
        `/schedule/export/pdf?${buildParams()}`,
        { responseType: 'blob' }
      )
      triggerDownload(res.data, `jadual-tempahan-${dateSuffix()}.pdf`)
    } catch {
      alert('Gagal mengeksport PDF. Sila cuba semula.')
    } finally {
      setExportLoading(null)
    }
  }

  // ─── Eksport Excel ───────────────────────────────────────────────────────────

  async function handleExportExcel() {
    setExportLoading('excel')
    try {
      const res = await axiosInstance.get(
        `/schedule/export/excel?${buildParams()}`,
        { responseType: 'blob' }
      )
      triggerDownload(res.data, `jadual-tempahan-${dateSuffix()}.xlsx`)
    } catch {
      alert('Gagal mengeksport Excel. Sila cuba semula.')
    } finally {
      setExportLoading(null)
    }
  }

  // ─── Helpers download ────────────────────────────────────────────────────────

  function triggerDownload(blob: Blob, filename: string) {
    const url  = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href  = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  function dateSuffix(): string {
    return new Date().toISOString().slice(0, 10).replace(/-/g, '')
  }

  // ─── Reset halaman apabila penapis berubah ───────────────────────────────────

  function handleSearch() {
    setSearch(searchInput)
    setCurrentPage(1)
  }

  function handleResetFilters() {
    setFilterFrom('')
    setFilterTo('')
    setFilterVehicle('')
    setFilterJabatan('')
    setFilterStatus('')
    setSearch('')
    setSearchInput('')
    setCurrentPage(1)
  }

  return (
    <Layout>
      <div>
        {/* ─── Tajuk halaman ────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Jadual Penggunaan Kenderaan</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {total > 0 ? `${total} rekod dijumpai` : 'Senarai semua rekod tempahan'}
            </p>
          </div>

          {/* Butang eksport */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportPdf}
              disabled={exportLoading !== null}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {exportLoading === 'pdf' ? (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              Eksport PDF
            </button>

            <button
              onClick={handleExportExcel}
              disabled={exportLoading !== null}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {exportLoading === 'excel' ? (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              Eksport Excel
            </button>
          </div>
        </div>

        {/* ─── Panel Penapis ────────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 shadow p-4 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">

            {/* Search */}
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">Carian</label>
              <div className="flex gap-1">
                <input
                  type="text"
                  placeholder="Nama pemohon / destinasi..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSearch}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Tarikh Dari */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tarikh Dari</label>
              <input
                type="date"
                value={filterFrom}
                onChange={e => { setFilterFrom(e.target.value); setCurrentPage(1) }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Tarikh Hingga */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tarikh Hingga</label>
              <input
                type="date"
                value={filterTo}
                onChange={e => { setFilterTo(e.target.value); setCurrentPage(1) }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Kenderaan */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kenderaan</label>
              <select
                value={filterVehicle}
                onChange={e => { setFilterVehicle(e.target.value); setCurrentPage(1) }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Kenderaan</option>
                {vehicles.map(v => (
                  <option key={v.id} value={String(v.id)}>
                    {v.plat_nombor} — {v.jenis}
                  </option>
                ))}
              </select>
            </div>

            {/* Jabatan */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Jabatan</label>
              <input
                type="text"
                placeholder="Nama jabatan..."
                value={filterJabatan}
                onChange={e => { setFilterJabatan(e.target.value); setCurrentPage(1) }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={filterStatus}
                onChange={e => { setFilterStatus(e.target.value as BookingStatus | ''); setCurrentPage(1) }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Status</option>
                {ALL_STATUSES.map(s => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </div>

            {/* Butang Reset */}
            <div className="flex items-end">
              <button
                onClick={handleResetFilters}
                className="w-full px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
              >
                Padam Penapis
              </button>
            </div>
          </div>
        </div>

        {/* ─── Error ────────────────────────────────────────────────────────── */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ─── Jadual ───────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <Th>No.</Th>
                  <Th>Tarikh Mula</Th>
                  <Th>Tarikh Tamat</Th>
                  <Th>Pemohon</Th>
                  <Th>Destinasi</Th>
                  <Th>Kenderaan</Th>
                  <Th>Pemandu</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  /* ─── Loading skeleton ──────────────────────────────── */
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {Array.from({ length: 8 }).map((__, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : bookings.length === 0 ? (
                  /* ─── Tiada data ────────────────────────────────────── */
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-gray-400 text-sm">
                      Tiada rekod tempahan ditemui berdasarkan penapis yang ditetapkan.
                    </td>
                  </tr>
                ) : (
                  /* ─── Baris data ────────────────────────────────────── */
                  bookings.map((b, index) => (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <Td className="text-gray-500">
                        {(currentPage - 1) * 20 + index + 1}
                      </Td>
                      <Td>{formatDT(b.tarikh_mula)}</Td>
                      <Td>{formatDT(b.tarikh_tamat)}</Td>
                      <Td>
                        <div className="font-medium text-gray-900">{b.user?.name ?? '-'}</div>
                        {b.user?.jabatan && (
                          <div className="text-xs text-gray-500 mt-0.5">{b.user.jabatan}</div>
                        )}
                      </Td>
                      <Td className="max-w-[200px]">
                        <span className="line-clamp-2">{b.destinasi}</span>
                      </Td>
                      <Td>
                        {b.vehicle ? (
                          <>
                            <div className="font-medium text-gray-900">{b.vehicle.plat_nombor}</div>
                            <div className="text-xs text-gray-500">{b.vehicle.jenis}</div>
                          </>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </Td>
                      <Td>{b.driver?.nama ?? <span className="text-gray-400">-</span>}</Td>
                      <Td>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[b.status]}`}>
                          {STATUS_LABEL[b.status]}
                        </span>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ─── Pagination ────────────────────────────────────────────────── */}
          {!loading && lastPage > 1 && (
            <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-600">
                Halaman <span className="font-semibold">{currentPage}</span> dari{' '}
                <span className="font-semibold">{lastPage}</span>
                <span className="ml-2 text-gray-400">({total} rekod)</span>
              </p>
              <div className="flex gap-1">
                <PagBtn
                  disabled={currentPage <= 1}
                  onClick={() => fetchBookings(currentPage - 1)}
                >
                  ← Sebelum
                </PagBtn>
                {Array.from({ length: Math.min(5, lastPage) }, (_, i) => {
                  const p = Math.max(1, Math.min(currentPage - 2, lastPage - 4)) + i
                  return p <= lastPage ? (
                    <PagBtn
                      key={p}
                      active={p === currentPage}
                      onClick={() => fetchBookings(p)}
                    >
                      {p}
                    </PagBtn>
                  ) : null
                })}
                <PagBtn
                  disabled={currentPage >= lastPage}
                  onClick={() => fetchBookings(currentPage + 1)}
                >
                  Seterus →
                </PagBtn>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

// ─── Komponen pembantu ─────────────────────────────────────────────────────────

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
      {children}
    </th>
  )
}

function Td({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`px-4 py-3 text-sm text-gray-800 whitespace-nowrap ${className}`}>
      {children}
    </td>
  )
}

function PagBtn({
  children,
  onClick,
  disabled = false,
  active = false,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed
        ${active
          ? 'bg-blue-600 text-white'
          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
        }`}
    >
      {children}
    </button>
  )
}
