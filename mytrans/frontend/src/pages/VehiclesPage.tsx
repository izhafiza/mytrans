import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import VehicleForm, { type VehicleFormData } from '../components/vehicles/VehicleForm'
import VehicleMaintenanceList from '../components/vehicles/VehicleMaintenanceList'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../lib/axios'
import type { Vehicle, VehicleStatus } from '../types'

// ─── Helpers ────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<VehicleStatus, string> = {
  tersedia: 'Tersedia',
  dalam_perjalanan: 'Dalam Perjalanan',
  penyelenggaraan: 'Penyelenggaraan',
}

const STATUS_BADGE: Record<VehicleStatus, string> = {
  tersedia:
    'bg-green-100 text-green-700 ring-1 ring-green-200',
  dalam_perjalanan:
    'bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200',
  penyelenggaraan:
    'bg-red-100 text-red-700 ring-1 ring-red-200',
}

const STATUS_DOT: Record<VehicleStatus, string> = {
  tersedia: 'bg-green-500',
  dalam_perjalanan: 'bg-yellow-500',
  penyelenggaraan: 'bg-red-500',
}

type FilterStatus = 'semua' | VehicleStatus

// ─── Komponen utama ─────────────────────────────────────────────────────────

/**
 * VehiclesPage — pengurusan fleet kenderaan jabatan.
 * - Pegawai Kenderaan & Pentadbir: CRUD penuh + rekod penyelenggaraan.
 * - Semua peranan lain: lihat sahaja (halaman ini diprotect di App.tsx).
 */
export default function VehiclesPage() {
  const { user } = useAuth()

  const canManage =
    user?.role.name === 'pegawai_kenderaan' || user?.role.name === 'pentadbir'

  // ── State ──────────────────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('semua')

  const [showForm, setShowForm] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formServerError, setFormServerError] = useState<string | null>(null)

  const [maintenanceVehicle, setMaintenanceVehicle] = useState<Vehicle | null>(null)

  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchVehicles = useCallback(async () => {
    setIsFetching(true)
    setFetchError(null)
    try {
      const params: Record<string, string> = {}
      if (filterStatus !== 'semua') params.status = filterStatus
      if (search.trim()) params.search = search.trim()
      const res = await axiosInstance.get('/vehicles', { params })
      setVehicles(res.data)
    } catch {
      setFetchError('Gagal memuatkan senarai kenderaan.')
    } finally {
      setIsFetching(false)
    }
  }, [filterStatus, search])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVehicles()
    }, search ? 300 : 0) // debounce search
    return () => clearTimeout(timer)
  }, [fetchVehicles, search])

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  async function handleFormSubmit(data: VehicleFormData) {
    setIsSubmitting(true)
    setFormServerError(null)
    try {
      if (editingVehicle) {
        await axiosInstance.put(`/vehicles/${editingVehicle.id}`, data)
      } else {
        await axiosInstance.post('/vehicles', data)
      }
      setShowForm(false)
      setEditingVehicle(null)
      await fetchVehicles()
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
        ?.response?.data
      const msg =
        errData?.errors
          ? Object.values(errData.errors).flat().join(' ')
          : (errData?.message ?? 'Ralat semasa menyimpan kenderaan.')
      setFormServerError(msg)
      throw err // supaya form tidak ditutup
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id)
    try {
      await axiosInstance.delete(`/vehicles/${id}`)
      setConfirmDeleteId(null)
      await fetchVehicles()
    } catch {
      alert('Gagal menyahaktifkan kenderaan.')
    } finally {
      setDeletingId(null)
    }
  }

  function openAdd() {
    setEditingVehicle(null)
    setFormServerError(null)
    setShowForm(true)
  }

  function openEdit(v: Vehicle) {
    setEditingVehicle(v)
    setFormServerError(null)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingVehicle(null)
    setFormServerError(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Layout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengurusan Kenderaan</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isFetching ? 'Memuatkan...' : `${vehicles.length} kenderaan dijumpai`}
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
              Tambah Kenderaan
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
              placeholder="Cari plat nombor atau jenis..."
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
            <option value="dalam_perjalanan">Dalam Perjalanan</option>
            <option value="penyelenggaraan">Penyelenggaraan</option>
          </select>
        </div>

        {/* Error state */}
        {fetchError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {fetchError}
            <button onClick={fetchVehicles} className="ml-auto font-medium underline">Cuba semula</button>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h8M8 11h4m-7 8l-3-3m0 0l3-3m-3 3h18M5 5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2H5z" />
            </svg>
            <p className="text-gray-500 font-medium">Tiada kenderaan dijumpai</p>
            <p className="text-gray-400 text-sm mt-1">
              {search || filterStatus !== 'semua'
                ? 'Cuba ubah carian atau penapis.'
                : canManage
                ? 'Klik "Tambah Kenderaan" untuk mendaftarkan kenderaan pertama.'
                : 'Tiada kenderaan berdaftar dalam sistem.'}
            </p>
          </div>
        ) : (
          /* Vehicle cards grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map((v) => (
              <VehicleCard
                key={v.id}
                vehicle={v}
                canManage={canManage}
                onEdit={() => openEdit(v)}
                onDelete={() => setConfirmDeleteId(v.id)}
                onMaintenance={() => setMaintenanceVehicle(v)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Modals ── */}

      {showForm && (
        <VehicleForm
          vehicle={editingVehicle}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          isLoading={isSubmitting}
        />
      )}

      {maintenanceVehicle && (
        <VehicleMaintenanceList
          vehicle={maintenanceVehicle}
          onClose={() => setMaintenanceVehicle(null)}
          onVehicleStatusChanged={fetchVehicles}
        />
      )}

      {/* Confirm delete dialog */}
      {confirmDeleteId !== null && (
        <ConfirmDeleteDialog
          vehicle={vehicles.find((v) => v.id === confirmDeleteId)!}
          isDeleting={deletingId === confirmDeleteId}
          onConfirm={() => handleDelete(confirmDeleteId)}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}
    </Layout>
  )
}

// ─── VehicleCard ─────────────────────────────────────────────────────────────

interface VehicleCardProps {
  vehicle: Vehicle
  canManage: boolean
  onEdit: () => void
  onDelete: () => void
  onMaintenance: () => void
}

function VehicleCard({ vehicle: v, canManage, onEdit, onDelete, onMaintenance }: VehicleCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col gap-4">
      {/* Top row: plat + status badge */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-lg font-bold text-gray-900 tracking-wide">{v.plat_nombor}</span>
          <p className="text-sm text-gray-500 mt-0.5">{v.jenis}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[v.status]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[v.status]}`} />
          {STATUS_LABEL[v.status]}
        </span>
      </div>

      {/* Details */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        <div>
          <dt className="text-xs text-gray-400 uppercase tracking-wide">Kapasiti</dt>
          <dd className="font-medium text-gray-700">{v.kapasiti} orang</dd>
        </div>
        {v.warna && (
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Warna</dt>
            <dd className="font-medium text-gray-700">{v.warna}</dd>
          </div>
        )}
        {v.tahun && (
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Tahun</dt>
            <dd className="font-medium text-gray-700">{v.tahun}</dd>
          </div>
        )}
      </dl>

      {v.catatan && (
        <p className="text-xs text-gray-500 italic border-t border-gray-100 pt-3 line-clamp-2">
          {v.catatan}
        </p>
      )}

      {/* Action buttons — hanya untuk pegawai_kenderaan dan pentadbir */}
      {canManage && (
        <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>

          <button
            onClick={onMaintenance}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Selenggara
          </button>

          <button
            onClick={onDelete}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Padam
          </button>
        </div>
      )}
    </div>
  )
}

// ─── ConfirmDeleteDialog ─────────────────────────────────────────────────────

interface ConfirmDeleteDialogProps {
  vehicle: Vehicle
  isDeleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDeleteDialog({ vehicle, isDeleting, onConfirm, onCancel }: ConfirmDeleteDialogProps) {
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
            <h3 className="font-semibold text-gray-900">Nyahaktifkan Kenderaan</h3>
            <p className="text-sm text-gray-500">Tindakan ini tidak boleh dibatalkan.</p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-6">
          Adakah anda pasti untuk nyahaktifkan kenderaan{' '}
          <span className="font-semibold">{vehicle.plat_nombor}</span>?
          Kenderaan ini tidak akan muncul dalam sistem selepas ini.
        </p>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {isDeleting && (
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
