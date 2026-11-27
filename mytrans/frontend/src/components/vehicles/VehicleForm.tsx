import { useState, useEffect } from 'react'
import type { Vehicle, VehicleStatus } from '../../types'

interface VehicleFormProps {
  /** Jika ada vehicle, mod kemaskini; jika null, mod tambah */
  vehicle?: Vehicle | null
  onSubmit: (data: VehicleFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export interface VehicleFormData {
  plat_nombor: string
  jenis: 'Kereta' | 'Van' | 'Bas' | 'Lori' | 'Motosikal'
  kapasiti: number | ''
  status: VehicleStatus
  warna: string
  tahun: number | ''
  catatan: string
}

const JENIS_OPTIONS = ['Kereta', 'Van', 'Bas', 'Lori', 'Motosikal'] as const
const STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
  { value: 'tersedia', label: 'Tersedia' },
  { value: 'dalam_perjalanan', label: 'Dalam Perjalanan' },
  { value: 'penyelenggaraan', label: 'Penyelenggaraan' },
]

const DEFAULT_FORM: VehicleFormData = {
  plat_nombor: '',
  jenis: 'Kereta',
  kapasiti: '',
  status: 'tersedia',
  warna: '',
  tahun: '',
  catatan: '',
}

/**
 * VehicleForm — modal borang tambah/kemaskini kenderaan.
 */
export default function VehicleForm({ vehicle, onSubmit, onCancel, isLoading = false }: VehicleFormProps) {
  const [form, setForm] = useState<VehicleFormData>(DEFAULT_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof VehicleFormData, string>>>({})

  // Isi semula form apabila prop vehicle berubah (mod kemaskini)
  useEffect(() => {
    if (vehicle) {
      setForm({
        plat_nombor: vehicle.plat_nombor,
        jenis: vehicle.jenis,
        kapasiti: vehicle.kapasiti,
        status: vehicle.status,
        warna: vehicle.warna ?? '',
        tahun: vehicle.tahun ?? '',
        catatan: vehicle.catatan ?? '',
      })
    } else {
      setForm(DEFAULT_FORM)
    }
    setErrors({})
  }, [vehicle])

  function validate(): boolean {
    const e: Partial<Record<keyof VehicleFormData, string>> = {}

    const plat = form.plat_nombor.trim()
    if (!plat) e.plat_nombor = 'Plat nombor diperlukan.'
    else if (plat.length > 20) e.plat_nombor = 'Plat nombor terlalu panjang (maks 20 aksara).'

    if (!form.jenis) e.jenis = 'Jenis kenderaan diperlukan.'

    if (form.kapasiti === '') e.kapasiti = 'Kapasiti diperlukan.'
    else if (Number(form.kapasiti) < 1 || Number(form.kapasiti) > 100)
      e.kapasiti = 'Kapasiti mestilah antara 1 hingga 100.'

    if (!form.status) e.status = 'Status diperlukan.'

    if (form.tahun !== '') {
      const y = Number(form.tahun)
      const currentYear = new Date().getFullYear()
      if (y < 1990 || y > currentYear + 1)
        e.tahun = `Tahun mestilah antara 1990 dan ${currentYear + 1}.`
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    await onSubmit({
      ...form,
      plat_nombor: form.plat_nombor.trim().toUpperCase(),
      kapasiti: Number(form.kapasiti),
      tahun: form.tahun === '' ? '' : Number(form.tahun),
    })
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof VehicleFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const isEdit = !!vehicle

  return (
    /* Overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Kemaskini Kenderaan' : 'Tambah Kenderaan Baru'}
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
          {/* Plat Nombor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plat Nombor <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="plat_nombor"
              value={form.plat_nombor}
              onChange={handleChange}
              placeholder="Contoh: WXX 1234"
              className={`w-full rounded-lg border px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.plat_nombor ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.plat_nombor && (
              <p className="mt-1 text-xs text-red-500">{errors.plat_nombor}</p>
            )}
          </div>

          {/* Jenis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jenis Kenderaan <span className="text-red-500">*</span>
            </label>
            <select
              name="jenis"
              value={form.jenis}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.jenis ? 'border-red-400' : 'border-gray-300'
              }`}
            >
              {JENIS_OPTIONS.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
            {errors.jenis && <p className="mt-1 text-xs text-red-500">{errors.jenis}</p>}
          </div>

          {/* Kapasiti & Tahun (2 lajur) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kapasiti (orang) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="kapasiti"
                value={form.kapasiti}
                onChange={handleChange}
                min={1}
                max={100}
                placeholder="Contoh: 7"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.kapasiti ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              {errors.kapasiti && (
                <p className="mt-1 text-xs text-red-500">{errors.kapasiti}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
              <input
                type="number"
                name="tahun"
                value={form.tahun}
                onChange={handleChange}
                min={1990}
                max={new Date().getFullYear() + 1}
                placeholder="Contoh: 2022"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.tahun ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              {errors.tahun && <p className="mt-1 text-xs text-red-500">{errors.tahun}</p>}
            </div>
          </div>

          {/* Warna & Status (2 lajur) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warna</label>
              <input
                type="text"
                name="warna"
                value={form.warna}
                onChange={handleChange}
                placeholder="Contoh: Putih"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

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
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
            <textarea
              name="catatan"
              value={form.catatan}
              onChange={handleChange}
              rows={3}
              placeholder="Catatan tambahan tentang kenderaan ini..."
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
              {isEdit ? 'Simpan Perubahan' : 'Tambah Kenderaan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
