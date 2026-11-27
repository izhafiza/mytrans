import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import type { Vehicle, Driver, Booking } from '../../types'
import axiosInstance from '../../lib/axios'

export interface AssignFormData {
  vehicle_id: number | ''
  driver_id: number | ''
  catatan: string
}

interface AssignFormProps {
  booking: Booking
  onSubmit: (data: AssignFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

type FormErrors = Partial<Record<keyof AssignFormData, string>>

/**
 * AssignForm — modal untuk Pegawai Kenderaan tetapkan kenderaan & pemandu
 * kepada tempahan yang berstatus 'menunggu_pegawai'.
 */
export default function AssignForm({ booking, onSubmit, onCancel, isLoading = false }: AssignFormProps) {
  const [form, setForm] = useState<AssignFormData>({ vehicle_id: '', driver_id: '', catatan: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loadingData, setLoadingData] = useState(true)

  // Ambil senarai kenderaan tersedia berdasarkan tarikh tempahan
  useEffect(() => {
    const fetchAvailable = async () => {
      setLoadingData(true)
      try {
        // Bina query params dari tarikh_mula dan tarikh_tamat tempahan
        const tarikhMula  = encodeURIComponent(booking.tarikh_mula)
        const tarikhTamat = encodeURIComponent(booking.tarikh_tamat)

        const [vRes, dRes] = await Promise.all([
          axiosInstance.get(`/vehicles/available?tarikh_mula=${tarikhMula}&tarikh_tamat=${tarikhTamat}`),
          axiosInstance.get('/drivers/available'),
        ])
        setVehicles(vRes.data)
        setDrivers(dRes.data)
      } catch {
        // Senyapkan ralat — senarai kekal kosong
      } finally {
        setLoadingData(false)
      }
    }
    fetchAvailable()
  }, [booking.tarikh_mula, booking.tarikh_tamat])

  function validate(): boolean {
    const e: FormErrors = {}
    if (!form.vehicle_id) e.vehicle_id = 'Sila pilih kenderaan.'
    if (booking.perlukan_pemandu && !form.driver_id) {
      e.driver_id = 'Tempahan ini memerlukan pemandu. Sila pilih pemandu.'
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
    e: ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value === '' ? '' : Number.isNaN(Number(value)) ? value : Number(value) }))
    if (errors[name as keyof AssignFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Tetapkan Kenderaan &amp; Pemandu</h2>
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

        {/* Ringkasan tempahan */}
        <div className="px-6 pt-4 pb-2">
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-800 space-y-1">
            <p><span className="font-medium">Destinasi:</span> {booking.destinasi}</p>
            <p>
              <span className="font-medium">Tarikh:</span>{' '}
              {booking.tarikh_mula.substring(0, 16).replace('T', ' ')} —{' '}
              {booking.tarikh_tamat.substring(0, 16).replace('T', ' ')}
            </p>
            <p><span className="font-medium">Penumpang:</span> {booking.bilangan_penumpang} orang</p>
            <p><span className="font-medium">Jenis:</span> {booking.jenis_kenderaan}</p>
            <p><span className="font-medium">Perlukan Pemandu:</span> {booking.perlukan_pemandu ? 'Ya' : 'Tidak'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">

          {loadingData ? (
            <div className="text-center py-6 text-gray-400 text-sm">Memuatkan senarai kenderaan...</div>
          ) : (
            <>
              {/* Kenderaan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kenderaan <span className="text-red-500">*</span>
                </label>
                {vehicles.length === 0 ? (
                  <p className="text-sm text-red-500">Tiada kenderaan tersedia pada tarikh ini.</p>
                ) : (
                  <select
                    name="vehicle_id"
                    value={form.vehicle_id}
                    onChange={handleChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.vehicle_id ? 'border-red-400' : 'border-gray-300'}`}
                  >
                    <option value="">— Pilih kenderaan —</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.plat_nombor} — {v.jenis} ({v.kapasiti} penumpang)
                      </option>
                    ))}
                  </select>
                )}
                {errors.vehicle_id && <p className="mt-1 text-xs text-red-500">{errors.vehicle_id}</p>}
              </div>

              {/* Pemandu */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pemandu{booking.perlukan_pemandu && <span className="text-red-500 ml-1">*</span>}
                  {!booking.perlukan_pemandu && <span className="ml-1 text-xs text-gray-400">(pilihan)</span>}
                </label>
                {drivers.length === 0 ? (
                  <p className="text-sm text-orange-500">Tiada pemandu tersedia pada masa ini.</p>
                ) : (
                  <select
                    name="driver_id"
                    value={form.driver_id}
                    onChange={handleChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.driver_id ? 'border-red-400' : 'border-gray-300'}`}
                  >
                    <option value="">— Tanpa pemandu —</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nama} — {d.no_telefon}
                      </option>
                    ))}
                  </select>
                )}
                {errors.driver_id && <p className="mt-1 text-xs text-red-500">{errors.driver_id}</p>}
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                <textarea
                  name="catatan"
                  value={form.catatan}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Catatan untuk pemohon (pilihan)..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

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
              disabled={isLoading || loadingData}
              className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              Tetapkan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
