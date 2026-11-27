import { useState, useEffect } from 'react'
import type { User, Role, UserRole } from '../../types'
import axiosInstance from '../../lib/axios'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UserFormData {
  name: string
  email: string
  password: string
  jabatan: string
  role_id: number | ''
}

interface UserFormProps {
  /** Jika ada user, mod kemaskini; jika null/undefined, mod tambah */
  user?: User | null
  onSubmit: (data: UserFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  serverError?: string | null
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ROLE_DISPLAY: Record<UserRole, string> = {
  pemohon:            'Pemohon',
  penyelia:           'Penyelia Jabatan',
  pegawai_kenderaan:  'Pegawai Kenderaan',
  pentadbir:          'Pentadbir',
}

const DEFAULT_FORM: UserFormData = {
  name:    '',
  email:   '',
  password:'',
  jabatan: '',
  role_id: '',
}

// ─── Komponen ─────────────────────────────────────────────────────────────────

/**
 * UserForm — modal borang tambah/kemaskini pengguna.
 * - Mod tambah: semua medan wajib termasuk password.
 * - Mod kemaskini: password optional (biarkan kosong untuk tidak ubah).
 */
export default function UserForm({ user, onSubmit, onCancel, isLoading = false, serverError }: UserFormProps) {
  const [form, setForm]   = useState<UserFormData>(DEFAULT_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormData, string>>>({})
  const [roles, setRoles]   = useState<Role[]>([])
  const [loadingRoles, setLoadingRoles] = useState(true)

  const isEdit = !!user

  // Muatkan senarai peranan dari API
  useEffect(() => {
    axiosInstance.get<Role[]>('/roles')
      .then((res) => setRoles(res.data))
      .catch(() => {/* guna fallback hardcode jika API gagal */})
      .finally(() => setLoadingRoles(false))
  }, [])

  // Isi semula form apabila prop user berubah
  useEffect(() => {
    if (user) {
      setForm({
        name:     user.name,
        email:    user.email,
        password: '',
        jabatan:  user.jabatan,
        role_id:  user.role_id,
      })
    } else {
      setForm(DEFAULT_FORM)
    }
    setErrors({})
  }, [user])

  // ── Validation ───────────────────────────────────────────────────────────

  function validate(): boolean {
    const e: Partial<Record<keyof UserFormData, string>> = {}

    const name = form.name.trim()
    if (!name) e.name = 'Nama pengguna diperlukan.'
    else if (name.length > 100) e.name = 'Nama terlalu panjang (maks 100 aksara).'

    const email = form.email.trim()
    if (!email) e.email = 'Alamat emel diperlukan.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Format emel tidak sah.'

    if (!isEdit && !form.password.trim()) {
      e.password = 'Kata laluan diperlukan untuk akaun baru.'
    } else if (form.password && form.password.length < 8) {
      e.password = 'Kata laluan mestilah sekurang-kurangnya 8 aksara.'
    }

    const jabatan = form.jabatan.trim()
    if (!jabatan) e.jabatan = 'Jabatan diperlukan.'
    else if (jabatan.length > 100) e.jabatan = 'Nama jabatan terlalu panjang (maks 100 aksara).'

    if (!form.role_id) e.role_id = 'Peranan diperlukan.'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Handlers ─────────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    await onSubmit({
      ...form,
      name:    form.name.trim(),
      email:   form.email.trim().toLowerCase(),
      jabatan: form.jabatan.trim(),
    })
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === 'role_id' ? (value === '' ? '' : Number(value)) : value,
    }))
    if (errors[name as keyof UserFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Kemaskini Pengguna' : 'Tambah Pengguna Baru'}
          </h2>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            aria-label="Tutup"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Server error */}
        {serverError && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Penuh <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Ahmad bin Ali"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          {/* Emel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat Emel <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="contoh@jabatan.gov.my"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>

          {/* Kata Laluan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kata Laluan {isEdit ? '' : <span className="text-red-500">*</span>}
              {isEdit && <span className="text-gray-400 font-normal ml-1">(biarkan kosong untuk tidak ubah)</span>}
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={isEdit ? '••••••••' : 'Min. 8 aksara'}
              autoComplete="new-password"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.password ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
          </div>

          {/* Jabatan & Peranan (2 lajur) */}
          <div className="grid grid-cols-2 gap-4">
            {/* Jabatan */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jabatan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="jabatan"
                value={form.jabatan}
                onChange={handleChange}
                placeholder="Contoh: Bahagian IT"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.jabatan ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              {errors.jabatan && <p className="mt-1 text-xs text-red-500">{errors.jabatan}</p>}
            </div>

            {/* Peranan */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Peranan <span className="text-red-500">*</span>
              </label>
              <select
                name="role_id"
                value={form.role_id}
                onChange={handleChange}
                disabled={loadingRoles}
                className={`w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.role_id ? 'border-red-400' : 'border-gray-300'
                }`}
              >
                <option value="">-- Pilih Peranan --</option>
                {roles.length > 0
                  ? roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {ROLE_DISPLAY[r.name] ?? r.display_name}
                      </option>
                    ))
                  : /* Fallback jika API gagal — hardcode 4 peranan */
                    Object.entries(ROLE_DISPLAY).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))
                }
              </select>
              {errors.role_id && <p className="mt-1 text-xs text-red-500">{errors.role_id}</p>}
            </div>
          </div>

          {/* Footer butang */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
