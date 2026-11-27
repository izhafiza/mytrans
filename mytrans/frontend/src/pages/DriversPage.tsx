import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import DriverForm, { type DriverFormData } from '../components/drivers/DriverForm'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../lib/axios'
import type { Driver, DriverStatus } from '../types'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<DriverStatus, string> = {
  tersedia: 'Tersedia',
  sedang_bertugas: 'Sedang Bertugas',
  tidak_aktif: 'Tidak Aktif',
}

const STATUS_BADGE: Record<DriverStatus, string> = {
  tersedia: 'bg-green-100 text-green-700 ring-1 ring-green-200',
  sedang_bertugas: 'bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200',
  tidak_aktif: 'bg-gray-100 text-gray-500 ring-1 ring-gray-200',
}

const STATUS_DOT: Record<DriverStatus, string> = {
  tersedia: 'bg-green-500',
  sedang_bertugas: 'bg-yellow-500',
  tidak_aktif: 'bg-gray-400',
}

type FilterStatus = 'semua' | DriverStatus

// ─── Komponen utama ───────────────────────────────────────────────────────────

/**
 * DriversPage — pengurusan senarai pemandu jabatan.
 * - Pegawai Kenderaan & Pentadbir: CRUD penuh.
 * - Route ini diprotect di App.tsx — hanya pegawai_kenderaan dan pentadbir boleh akses.
 */
export default function DriversPage() {
  const { user } = useAuth()

  const canManage =
    user?.role.name === 'pegawai_kenderaan' || user?.role.name === 'pentadbir'

  // ── State ──────────────────────────────────────────────────────────────────
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('semua')

  const [showForm, setShowForm] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formServerError, setFormServerError] = useState<string | null>(null)

  const [deactivatingId, setDeactivatingId] = useState<number | null>(null)
  const [confirmDeactivateId, setConfirmDeactivateId] = useState<number | null>(null)

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchDrivers = useCallback(async () => {
    setIsFetching(true)
    setFetchError(null)
    try {
      const params: Record<string, string> = {}
      if (filterStatus !== 'semua') params.status = filterStatus
      if (search.trim()) params.search = search.trim()
      const res = await axiosInstance.get('/drivers', { params })
      setDrivers(res.data)
    } catch {
      setFetchError('Gagal memuatkan senarai pemandu.')
    } finally {
      setIsFetching(false)
    }
  }, [filterStatus, search])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDrivers()
    }, search ? 300 : 0) // debounce search
    return () => clearTimeout(timer)
  }, [fetchDrivers, search])

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  async function handleFormSubmit(data: DriverFormData) {
    setIsSubmitting(true)
    setFormServerError(null)
    try {
      if (editingDriver) {
        await axiosInstance.put(`/drivers/${editingDriver.id}`, data)
      } else {
        await axiosInstance.post('/drivers', data)
      }
      setShowForm(false)
      setEditingDriver(null)
      await fetchDrivers()
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
        ?.response?.data
      const msg =
        errData?.errors
          ? Object.values(errData.errors).flat().join(' ')
          : (errData?.message ?? 'Ralat semasa menyimpan pemandu.')
      setFormServerError(msg)
      throw err // supaya form tidak ditutup
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDeactivate(id: number) {
    setDeactivatingId(id)
    try {
      await axiosInstance.delete(`/drivers/${id}`)
      setConfirmDeactivateId(null)
      await fetchDrivers()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Gagal menyahaktifkan pemandu.'
      alert(msg)
    } finally {
      setDeactivatingId(null)
    }
  }

  function openAdd() {
    setEditingDriver(null)
    setFormServerError(null)
    setShowForm(true)
  }

  function openEdit(d: Driver) {
    setEditingDriver(d)
    setFormServerError(null)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingDriver(null)
    setFormServerError(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Layout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengurusan Pemandu</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isFetching ? 'Memuatkan...' : `${drivers.length} pemandu dijumpai`}
            </p>
          </div>
          {canManage && (
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Pemandu
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau no. lesen..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="semua">Semua Status</option>
            <option value="tersedia">Tersedia</option>
            <option value="sedang_bertugas">Sedang Bertugas</option>
            <option value="tidak_aktif">Tidak Aktif</option>
          </select>
        </div>

        {/* Error state */}
        {fetchError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {fetchError}
            <button onClick={fetchDrivers} className="ml-auto font-medium underline">Cuba semula</button>
          </div>
        )}

        {/* Form server error */}
        {formServerError && showForm && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            {formServerError}
          </div>
        )}

        {/* Loading skeleton */}
        {isFetching ? (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Nama', 'No. Lesen', 'No. Telefon', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-5 bg-gray-100 rounded-full w-20" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : drivers.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <p className="text-gray-500 font-medium">Tiada pemandu dijumpai</p>
            <p className="text-gray-400 text-sm mt-1">
              {search || filterStatus !== 'semua'
                ? 'Cuba ubah carian atau penapis.'
                : canManage
                ? 'Klik "Tambah Pemandu" untuk mendaftarkan pemandu pertama.'
                : 'Tiada pemandu berdaftar dalam sistem.'}
            </p>
          </div>
        ) : (
          /* Drivers table */
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Nama</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">No. Lesen</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">No. Telefon</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  {canManage && (
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Tindakan</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {drivers.map((d) => (
                  <DriverRow
                    key={d.id}
                    driver={d}
                    canManage={canManage}
                    onEdit={() => openEdit(d)}
                    onDeactivate={() => setConfirmDeactivateId(d.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modals ── */}

      {showForm && (
        <DriverForm
          driver={editingDriver}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          isLoading={isSubmitting}
        />
      )}

      {/* Confirm deactivate dialog */}
      {confirmDeactivateId !== null && (
        <ConfirmDeactivateDialog
          driver={drivers.find((d) => d.id === confirmDeactivateId)!}
          isDeactivating={deactivatingId === confirmDeactivateId}
          onConfirm={() => handleDeactivate(confirmDeactivateId)}
          onCancel={() => setConfirmDeactivateId(null)}
        />
      )}
    </Layout>
  )
}

// ─── DriverRow ────────────────────────────────────────────────────────────────

interface DriverRowProps {
  driver: Driver
  canManage: boolean
  onEdit: () => void
  onDeactivate: () => void
}

function DriverRow({ driver: d, canManage, onEdit, onDeactivate }: DriverRowProps) {
  const isBusy = d.status === 'sedang_bertugas'

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      {/* Nama */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-blue-600">
              {d.nama.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{d.nama}</p>
            {d.catatan && (
              <p className="text-xs text-gray-400 truncate max-w-[180px]">{d.catatan}</p>
            )}
          </div>
        </div>
      </td>

      {/* No Lesen */}
      <td className="px-4 py-3">
        <span className="font-mono text-gray-700 tracking-wide">{d.no_lesen}</span>
      </td>

      {/* No Telefon */}
      <td className="px-4 py-3 text-gray-600">{d.no_telefon}</td>

      {/* Status badge */}
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[d.status]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[d.status]}`} />
          {STATUS_LABEL[d.status]}
        </span>
      </td>

      {/* Tindakan */}
      {canManage && (
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={onEdit}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </button>

            {/* Butang nyahaktif — disable jika sedang bertugas */}
            <button
              onClick={onDeactivate}
              disabled={isBusy || d.status === 'tidak_aktif'}
              title={
                isBusy
                  ? 'Pemandu sedang bertugas — tidak boleh dinyahaktifkan'
                  : d.status === 'tidak_aktif'
                  ? 'Pemandu sudah tidak aktif'
                  : 'Nyahaktifkan pemandu'
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              Nyahaktif
            </button>
          </div>
        </td>
      )}
    </tr>
  )
}

// ─── ConfirmDeactivateDialog ──────────────────────────────────────────────────

interface ConfirmDeactivateDialogProps {
  driver: Driver
  isDeactivating: boolean
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDeactivateDialog({ driver, isDeactivating, onConfirm, onCancel }: ConfirmDeactivateDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Nyahaktifkan Pemandu</h3>
            <p className="text-sm text-gray-500">Pemandu tidak akan muncul dalam senarai aktif.</p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-6">
          Adakah anda pasti untuk nyahaktifkan pemandu{' '}
          <span className="font-semibold">{driver.nama}</span>?
          Status pemandu akan ditukar kepada <span className="font-medium text-red-600">Tidak Aktif</span>.
        </p>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeactivating}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeactivating}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {isDeactivating && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            Ya, Nyahaktifkan
          </button>
        </div>
      </div>
    </div>
  )
}
