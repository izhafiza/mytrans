import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import UserForm, { type UserFormData } from '../components/users/UserForm'
import UserDetail from '../components/users/UserDetail'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../lib/axios'
import type { User, UserRole, PaginatedResponse } from '../types'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ROLE_DISPLAY: Record<UserRole, string> = {
  pemohon:           'Pemohon',
  penyelia:          'Penyelia Jabatan',
  pegawai_kenderaan: 'Pegawai Kenderaan',
  pentadbir:         'Pentadbir',
}

const ROLE_BADGE: Record<UserRole, string> = {
  pemohon:           'bg-blue-100 text-blue-700',
  penyelia:          'bg-green-100 text-green-700',
  pegawai_kenderaan: 'bg-yellow-100 text-yellow-700',
  pentadbir:         'bg-purple-100 text-purple-700',
}

type FilterRole = '' | UserRole

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('')
}

function formatDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─── Komponen utama ───────────────────────────────────────────────────────────

/**
 * UsersPage — Pengurusan pengguna sistem (pentadbir sahaja).
 * - Senarai pengguna dengan search, penapis jabatan & peranan
 * - Tambah, Edit, Toggle Aktif, Reset Password
 * - Paparan butiran pengguna
 */
export default function UsersPage() {
  const { user: currentUser } = useAuth()

  // ── State ──────────────────────────────────────────────────────────────────

  const [users, setUsers]           = useState<User[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage]       = useState(1)
  const [total, setTotal]             = useState(0)

  // Penapis
  const [search, setSearch]             = useState('')
  const [filterJabatan, setFilterJabatan] = useState('')
  const [filterRole, setFilterRole]     = useState<FilterRole>('')
  const [filterActive, setFilterActive] = useState('')

  // Modals
  const [showForm, setShowForm]           = useState(false)
  const [editingUser, setEditingUser]     = useState<User | null>(null)
  const [isSubmitting, setIsSubmitting]   = useState(false)
  const [formServerError, setFormServerError] = useState<string | null>(null)

  const [detailUserId, setDetailUserId]   = useState<number | null>(null)

  // Toggle Aktif
  const [togglingId, setTogglingId]           = useState<number | null>(null)
  const [confirmToggleUser, setConfirmToggleUser] = useState<User | null>(null)

  // Reset Password
  const [resettingId, setResettingId]           = useState<number | null>(null)
  const [confirmResetUser, setConfirmResetUser] = useState<User | null>(null)

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchUsers = useCallback(async (page = 1) => {
    setIsFetching(true)
    setFetchError(null)
    try {
      const params: Record<string, string | number> = { page }
      if (search.trim())    params.search    = search.trim()
      if (filterJabatan)    params.jabatan   = filterJabatan
      if (filterRole)       params.role      = filterRole
      if (filterActive)     params.is_active = filterActive

      const res = await axiosInstance.get<PaginatedResponse<User>>('/users', { params })
      setUsers(res.data.data)
      setCurrentPage(res.data.current_page)
      setLastPage(res.data.last_page)
      setTotal(res.data.total)
    } catch {
      setFetchError('Gagal memuatkan senarai pengguna.')
    } finally {
      setIsFetching(false)
    }
  }, [search, filterJabatan, filterRole, filterActive])

  // Debounce search, reset ke page 1 bila filter berubah
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(1)
    }, search ? 300 : 0)
    return () => clearTimeout(timer)
  }, [fetchUsers, search, filterJabatan, filterRole, filterActive])

  // ── CRUD handlers ──────────────────────────────────────────────────────────

  async function handleFormSubmit(data: UserFormData) {
    setIsSubmitting(true)
    setFormServerError(null)
    try {
      if (editingUser) {
        await axiosInstance.put(`/users/${editingUser.id}`, data)
      } else {
        await axiosInstance.post('/users', data)
      }
      setShowForm(false)
      setEditingUser(null)
      await fetchUsers(editingUser ? currentPage : 1)
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
        ?.response?.data
      const msg = errData?.errors
        ? Object.values(errData.errors).flat().join(' ')
        : (errData?.message ?? 'Ralat semasa menyimpan pengguna.')
      setFormServerError(msg)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleToggleActive(user: User) {
    setTogglingId(user.id)
    setConfirmToggleUser(null)
    try {
      await axiosInstance.patch(`/users/${user.id}/toggle-active`)
      await fetchUsers(currentPage)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Gagal mengubah status pengguna.'
      alert(msg)
    } finally {
      setTogglingId(null)
    }
  }

  async function handleResetPassword(user: User) {
    setResettingId(user.id)
    setConfirmResetUser(null)
    try {
      const res = await axiosInstance.patch<{ message: string }>(`/users/${user.id}/reset-password`)
      alert(res.data.message)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Gagal mereset kata laluan.'
      alert(msg)
    } finally {
      setResettingId(null)
    }
  }

  function openAdd() {
    setEditingUser(null)
    setFormServerError(null)
    setShowForm(true)
  }

  function openEdit(u: User) {
    setEditingUser(u)
    setFormServerError(null)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingUser(null)
    setFormServerError(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Layout>
      <div className="space-y-6">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengurusan Pengguna</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isFetching ? 'Memuatkan...' : `${total} pengguna dijumpai`}
            </p>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Pengguna
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau emel..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Jabatan filter */}
          <input
            type="text"
            value={filterJabatan}
            onChange={(e) => setFilterJabatan(e.target.value)}
            placeholder="Tapis jabatan..."
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-44"
          />

          {/* Peranan filter */}
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as FilterRole)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Peranan</option>
            <option value="pemohon">Pemohon</option>
            <option value="penyelia">Penyelia Jabatan</option>
            <option value="pegawai_kenderaan">Pegawai Kenderaan</option>
            <option value="pentadbir">Pentadbir</option>
          </select>

          {/* Status filter */}
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Status</option>
            <option value="1">Aktif</option>
            <option value="0">Tidak Aktif</option>
          </select>
        </div>

        {/* Error state */}
        {fetchError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {fetchError}
            <button onClick={() => fetchUsers(currentPage)} className="ml-auto font-medium underline">Cuba semula</button>
          </div>
        )}

        {/* Loading skeleton */}
        {isFetching ? (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Pengguna', 'Jabatan', 'Peranan', 'Status', 'Tarikh Daftar', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200" />
                        <div className="space-y-1">
                          <div className="h-4 bg-gray-200 rounded w-32" />
                          <div className="h-3 bg-gray-100 rounded w-44" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-5 bg-gray-100 rounded-full w-20" /></td>
                    <td className="px-4 py-3"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-24 ml-auto" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : users.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-gray-500 font-medium">Tiada pengguna dijumpai</p>
            <p className="text-gray-400 text-sm mt-1">
              {search || filterJabatan || filterRole || filterActive
                ? 'Cuba ubah carian atau penapis.'
                : 'Klik "Tambah Pengguna" untuk mendaftarkan pengguna pertama.'}
            </p>
          </div>
        ) : (
          /* Users table */
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Pengguna</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Jabatan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Peranan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Tarikh Daftar</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <UserRow
                      key={u.id}
                      user={u}
                      isSelf={u.id === currentUser?.id}
                      isToggling={togglingId === u.id}
                      isResetting={resettingId === u.id}
                      onView={() => setDetailUserId(u.id)}
                      onEdit={() => openEdit(u)}
                      onToggle={() => setConfirmToggleUser(u)}
                      onReset={() => setConfirmResetUser(u)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-500">
                  Halaman {currentPage} daripada {lastPage} ({total} rekod)
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchUsers(currentPage - 1)}
                    disabled={currentPage === 1 || isFetching}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Sebelum
                  </button>
                  <button
                    onClick={() => fetchUsers(currentPage + 1)}
                    disabled={currentPage === lastPage || isFetching}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Seterusnya →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modals ── */}

      {showForm && (
        <UserForm
          user={editingUser}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          isLoading={isSubmitting}
          serverError={formServerError}
        />
      )}

      {detailUserId !== null && (
        <UserDetail
          userId={detailUserId}
          onClose={() => setDetailUserId(null)}
        />
      )}

      {confirmToggleUser && (
        <ConfirmToggleDialog
          user={confirmToggleUser}
          isLoading={togglingId === confirmToggleUser.id}
          onConfirm={() => handleToggleActive(confirmToggleUser)}
          onCancel={() => setConfirmToggleUser(null)}
        />
      )}

      {confirmResetUser && (
        <ConfirmResetDialog
          user={confirmResetUser}
          isLoading={resettingId === confirmResetUser.id}
          onConfirm={() => handleResetPassword(confirmResetUser)}
          onCancel={() => setConfirmResetUser(null)}
        />
      )}
    </Layout>
  )
}

// ─── UserRow ──────────────────────────────────────────────────────────────────

interface UserRowProps {
  user: User
  isSelf: boolean
  isToggling: boolean
  isResetting: boolean
  onView: () => void
  onEdit: () => void
  onToggle: () => void
  onReset: () => void
}

function UserRow({ user: u, isSelf, isToggling, isResetting, onView, onEdit, onToggle, onReset }: UserRowProps) {
  const roleName = u.role.name as UserRole

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      {/* Pengguna */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-indigo-600">{getInitials(u.name)}</span>
          </div>
          <div>
            <button
              onClick={onView}
              className="font-medium text-gray-900 hover:text-blue-600 transition-colors text-left"
            >
              {u.name}
              {isSelf && (
                <span className="ml-1.5 text-xs text-gray-400 font-normal">(anda)</span>
              )}
            </button>
            <p className="text-xs text-gray-400">{u.email}</p>
          </div>
        </div>
      </td>

      {/* Jabatan */}
      <td className="px-4 py-3 text-gray-600 text-sm">{u.jabatan}</td>

      {/* Peranan badge */}
      <td className="px-4 py-3">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGE[roleName]}`}>
          {ROLE_DISPLAY[roleName]}
        </span>
      </td>

      {/* Status badge */}
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
          u.is_active
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
          {u.is_active ? 'Aktif' : 'Tidak Aktif'}
        </span>
      </td>

      {/* Tarikh Daftar */}
      <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(u.created_at)}</td>

      {/* Tindakan */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1.5">
          {/* Butang lihat */}
          <button
            onClick={onView}
            title="Lihat butiran"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Lihat
          </button>

          {/* Butang edit */}
          <button
            onClick={onEdit}
            title="Edit pengguna"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>

          {/* Butang toggle & reset — JANGAN papar untuk diri sendiri */}
          {!isSelf && (
            <>
              {/* Toggle aktif */}
              <button
                onClick={onToggle}
                disabled={isToggling}
                title={u.is_active ? 'Nyahaktifkan akaun' : 'Aktifkan akaun'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-50 ${
                  u.is_active
                    ? 'text-orange-600 bg-orange-50 hover:bg-orange-100'
                    : 'text-green-600 bg-green-50 hover:bg-green-100'
                }`}
              >
                {isToggling ? (
                  <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d={u.is_active
                        ? 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636'
                        : 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'}
                    />
                  </svg>
                )}
                {u.is_active ? 'Nyahaktif' : 'Aktifkan'}
              </button>

              {/* Reset password */}
              <button
                onClick={onReset}
                disabled={isResetting}
                title="Reset kata laluan"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
              >
                {isResetting ? (
                  <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                )}
                Reset
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

// ─── ConfirmToggleDialog ──────────────────────────────────────────────────────

interface ConfirmToggleDialogProps {
  user: User
  isLoading: boolean
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmToggleDialog({ user: u, isLoading, onConfirm, onCancel }: ConfirmToggleDialogProps) {
  const willDeactivate = u.is_active

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            willDeactivate ? 'bg-orange-100' : 'bg-green-100'
          }`}>
            <svg className={`w-5 h-5 ${willDeactivate ? 'text-orange-600' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d={willDeactivate
                  ? 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
                  : 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'}
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {willDeactivate ? 'Nyahaktifkan Pengguna' : 'Aktifkan Pengguna'}
            </h3>
            <p className="text-sm text-gray-500">
              {willDeactivate
                ? 'Pengguna tidak akan dapat log masuk.'
                : 'Pengguna akan dapat log masuk semula.'}
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-6">
          {willDeactivate ? (
            <>Adakah anda pasti untuk nyahaktifkan akaun{' '}
            <span className="font-semibold">{u.name}</span>?
            Semua sesi aktif pengguna ini akan ditamatkan.</>
          ) : (
            <>Adakah anda pasti untuk aktifkan semula akaun{' '}
            <span className="font-semibold">{u.name}</span>?</>
          )}
        </p>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-60 flex items-center gap-2 ${
              willDeactivate ? 'bg-orange-600 hover:bg-orange-700' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isLoading && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            {willDeactivate ? 'Ya, Nyahaktifkan' : 'Ya, Aktifkan'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── ConfirmResetDialog ───────────────────────────────────────────────────────

interface ConfirmResetDialogProps {
  user: User
  isLoading: boolean
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmResetDialog({ user: u, isLoading, onConfirm, onCancel }: ConfirmResetDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Reset Kata Laluan</h3>
            <p className="text-sm text-gray-500">Kata laluan akan ditukar kepada lalai.</p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-2">
          Adakah anda pasti untuk reset kata laluan{' '}
          <span className="font-semibold">{u.name}</span>?
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Kata laluan baharu: <span className="font-mono font-medium text-gray-700">Password@123</span>
        </p>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {isLoading && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            Ya, Reset Kata Laluan
          </button>
        </div>
      </div>
    </div>
  )
}
