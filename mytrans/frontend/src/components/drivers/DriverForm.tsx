import { useState, useEffect } from 'react'
import type { Driver, DriverStatus } from '../../types'

interface DriverFormProps {
  /** Jika ada driver, mod kemaskini; jika null/undefined, mod tambah */
  driver?: Driver | null
  onSubmit: (data: DriverFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export interface DriverFormData {
  nama: string
  no_lesen: string
  no_telefon: string
  status: DriverStatus
  catatan: string
}

const STATUS_OPTIONS: { value: DriverStatus; label: string }[] = [
  { value: 'tersedia', label: 'Tersedia' },
  { value: 'sedang_bertugas', label: 'Sedang Bertugas' },
  { value: 'tidak_aktif', label: 'Tidak Aktif' },
]

const DEFAULT_FORM: DriverFormData = {
  nama: '',
  no_lesen: '',
  no_telefon: '',
  status: 'tersedia',
  catatan: '',
}

/**
 * DriverForm — modal borang tambah/kemaskini pemandu.
 */
export default function DriverForm({ driver, onSubmit, onCancel, isLoading = false }: DriverFormProps) {
  const [form, setForm] = useState<DriverFormData>(DEFAULT_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof DriverFormData, string>>>({})

  // Isi semula form apabila prop driver berubah (mod kemaskini)
  useEffect(() => {
    if (driver) {
      setForm({
        nama: driver.nama,
        no_lesen: driver.no_lesen,
        no_telefon: driver.no_telefon,
        status: driver.status,
        catatan: driver.catatan ?? '',
      })
    } else {
      setForm(DEFAULT_FORM)
    }
    setErrors({})
  }, [driver])

  function validate(): boolean {
    const e: Partial<Record<keyof DriverFormData, string>> = {}

    const nama = form.nama.trim()
    if (!nama) e.nama = 'Nama pemandu diperlukan.'
    else if (nama.length > 100) e.nama = 'Nama terlalu panjang (maks 100 aksara).'

    const lesen = form.no_lesen.trim()
    if (!lesen) e.no_lesen = 'No. lesen diperlukan.'
    else if (lesen.length > 20) e.no_lesen = 'No. lesen terlalu panjang (maks 20 aksara).'

    const telefon = form.no_telefon.trim()
    if (!telefon) e.no_telefon = 'No. telefon diperlukan.'
    else if (telefon.length > 20) e.no_telefon = 'No. telefon terlalu panjang (maks 20 aksara).'

    if (!form.status) e.status = 'Status diperlukan.'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    await onSubmit({
      ...form,
      nama: form.nama.trim(),
      no_lesen: form.no_lesen.trim().toUpperCase(),
      no_telefon: form.no_telefon.trim(),
    })
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof DriverFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const isEdit = !!driver

  return (
    /* Overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Kemaskini Pemandu' : 'Tambah Pemandu Baru'}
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Penuh <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              placeholder="Contoh: Ahmad bin Ali"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.nama ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.nama && <p className="mt-1 text-xs text-red-500">{errors.nama}</p>}
          </div>

          {/* No Lesen & No Telefon (2 lajur) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                No. Lesen <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="no_lesen"
                value={form.no_lesen}
                onChange={handleChange}
                placeholder="Contoh: D1234567"
                className={`w-full rounded-lg border px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.no_lesen ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              {errors.no_lesen && <p className="mt-1 text-xs text-red-500">{errors.no_lesen}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                No. Telefon <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="no_telefon"
                value={form.no_telefon}
                onChange={handleChange}
                placeholder="Contoh: 0123456789"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.no_telefon ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              {errors.no_telefon && <p className="mt-1 text-xs text-red-500">{errors.no_telefon}</p>}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.status ? 'border-red-400' : 'border-gray-300'
              }`}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            {errors.status && <p className="mt-1 text-xs text-red-500">{errors.status}</p>}
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
            <textarea
              name="catatan"
              value={form.catatan}
              onChange={handleChange}
              rows={3}
              placeholder="Catatan tambahan tentang pemandu ini..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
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
              {isEdit ? 'Simpan Perubahan' : 'Tambah Pemandu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
