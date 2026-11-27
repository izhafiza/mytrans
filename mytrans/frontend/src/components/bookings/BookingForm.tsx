import { useState, type FormEvent, type ChangeEvent } from 'react'

export interface BookingFormData {
  tarikh_mula: string
  tarikh_tamat: string
  destinasi: string
  tujuan: string
  bilangan_penumpang: number
  jenis_kenderaan: 'Kereta' | 'Van' | 'Bas' | 'Lori' | 'Motosikal'
  perlukan_pemandu: boolean
  anggaran_km: string
  catatan_pemohon: string
}

interface BookingFormProps {
  onSubmit: (data: BookingFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const JENIS_OPTIONS: BookingFormData['jenis_kenderaan'][] = ['Kereta', 'Van', 'Bas', 'Lori', 'Motosikal']

const DEFAULT_FORM: BookingFormData = {
  tarikh_mula: '',
  tarikh_tamat: '',
  destinasi: '',
  tujuan: '',
  bilangan_penumpang: 1,
  jenis_kenderaan: 'Kereta',
  perlukan_pemandu: false,
  anggaran_km: '',
  catatan_pemohon: '',
}

type FormErrors = Partial<Record<keyof BookingFormData, string>>

/**
 * BookingForm — modal borang buat tempahan kenderaan baru.
 * Hanya untuk peranan Pemohon.
 */
export default function BookingForm({ onSubmit, onCancel, isLoading = false }: BookingFormProps) {
  const [form, setForm] = useState<BookingFormData>(DEFAULT_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  function validate(): boolean {
    const e: FormErrors = {}

    if (!form.tarikh_mula) e.tarikh_mula = 'Tarikh mula diperlukan.'
    if (!form.tarikh_tamat) e.tarikh_tamat = 'Tarikh tamat diperlukan.'
    if (form.tarikh_mula && form.tarikh_tamat && form.tarikh_tamat <= form.tarikh_mula) {
      e.tarikh_tamat = 'Tarikh tamat mesti selepas tarikh mula.'
    }
    if (!form.destinasi.trim()) e.destinasi = 'Destinasi diperlukan.'
    if (!form.tujuan.trim()) e.tujuan = 'Tujuan perjalanan diperlukan.'
    if (form.bilangan_penumpang < 1) e.bilangan_penumpang = 'Bilangan penumpang mestilah sekurang-kurangnya 1.'
    if (!form.jenis_kenderaan) e.jenis_kenderaan = 'Jenis kenderaan diperlukan.'
    if (form.anggaran_km !== '' && isNaN(Number(form.anggaran_km))) {
      e.anggaran_km = 'Anggaran km mestilah nombor.'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    await onSubmit(form)
  }

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = e.target
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setForm((prev) => ({ ...prev, [name]: newValue }))
    if (errors[name as keyof BookingFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Buat Tempahan Kenderaan Baru</h2>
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Tarikh Mula & Tamat */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tarikh Mula <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="tarikh_mula"
                value={form.tarikh_mula}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.tarikh_mula ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.tarikh_mula && <p className="mt-1 text-xs text-red-500">{errors.tarikh_mula}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tarikh Tamat <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="tarikh_tamat"
                value={form.tarikh_tamat}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.tarikh_tamat ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.tarikh_tamat && <p className="mt-1 text-xs text-red-500">{errors.tarikh_tamat}</p>}
            </div>
          </div>

          {/* Destinasi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Destinasi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="destinasi"
              value={form.destinasi}
              onChange={handleChange}
              placeholder="Contoh: Pejabat Wilayah Persekutuan KL"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.destinasi ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.destinasi && <p className="mt-1 text-xs text-red-500">{errors.destinasi}</p>}
          </div>

          {/* Tujuan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tujuan Perjalanan <span className="text-red-500">*</span>
            </label>
            <textarea
              name="tujuan"
              value={form.tujuan}
              onChange={handleChange}
              rows={2}
              placeholder="Huraikan tujuan perjalanan ini..."
              className={`w-full rounded-lg border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.tujuan ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.tujuan && <p className="mt-1 text-xs text-red-500">{errors.tujuan}</p>}
          </div>

          {/* Bilangan Penumpang & Jenis Kenderaan */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bil. Penumpang <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="bilangan_penumpang"
                value={form.bilangan_penumpang}
                onChange={handleChange}
                min={1}
                max={100}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.bilangan_penumpang ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.bilangan_penumpang && <p className="mt-1 text-xs text-red-500">{errors.bilangan_penumpang}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jenis Kenderaan <span className="text-red-500">*</span>
              </label>
              <select
                name="jenis_kenderaan"
                value={form.jenis_kenderaan}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {JENIS_OPTIONS.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Perlukan Pemandu & Anggaran KM */}
          <div className="grid grid-cols-2 gap-4 items-start">
            <div className="flex items-center gap-2 mt-6">
              <input
                type="checkbox"
                id="perlukan_pemandu"
                name="perlukan_pemandu"
                checked={form.perlukan_pemandu}
                onChange={handleChange}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="perlukan_pemandu" className="text-sm font-medium text-gray-700">
                Perlukan Pemandu
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Anggaran Jarak (km)</label>
              <input
                type="number"
                name="anggaran_km"
                value={form.anggaran_km}
                onChange={handleChange}
                min={0}
                placeholder="cth: 150"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.anggaran_km ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.anggaran_km && <p className="mt-1 text-xs text-red-500">{errors.anggaran_km}</p>}
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Pemohon</label>
            <textarea
              name="catatan_pemohon"
              value={form.catatan_pemohon}
              onChange={handleChange}
              rows={2}
              placeholder="Maklumat tambahan untuk penyelia atau pegawai kenderaan..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Footer */}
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
              Hantar Tempahan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
