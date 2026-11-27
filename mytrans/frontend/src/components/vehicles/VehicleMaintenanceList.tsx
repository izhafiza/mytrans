import { useState, useEffect, useCallback } from 'react'
import type { Vehicle, VehicleMaintenance } from '../../types'
import axiosInstance from '../../lib/axios'

interface VehicleMaintenanceListProps {
  vehicle: Vehicle
  onClose: () => void
  /** Dipanggil bila status kenderaan berubah supaya halaman utama refresh */
  onVehicleStatusChanged?: () => void
}

interface MaintenanceForm {
  tarikh_mula: string
  tarikh_tamat: string
  penerangan: string
  kos: string
}

const EMPTY_FORM: MaintenanceForm = {
  tarikh_mula: '',
  tarikh_tamat: '',
  penerangan: '',
  kos: '',
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * VehicleMaintenanceList — panel rekod penyelenggaraan untuk satu kenderaan.
 * Dibuka dalam modal.
 */
export default function VehicleMaintenanceList({
  vehicle,
  onClose,
  onVehicleStatusChanged,
}: VehicleMaintenanceListProps) {
  const [records, setRecords] = useState<VehicleMaintenance[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<MaintenanceForm>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Partial<MaintenanceForm>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [completingId, setCompletingId] = useState<number | null>(null)

  const fetchRecords = useCallback(async () => {
    setIsFetching(true)
    setFetchError(null)
    try {
      const res = await axiosInstance.get(`/vehicles/${vehicle.id}/maintenance`)
      setRecords(res.data)
    } catch {
      setFetchError('Gagal memuatkan rekod penyelenggaraan.')
    } finally {
      setIsFetching(false)
    }
  }, [vehicle.id])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  function validateForm(): boolean {
    const e: Partial<MaintenanceForm> = {}
    if (!form.tarikh_mula) e.tarikh_mula = 'Tarikh mula diperlukan.'
    if (!form.penerangan.trim()) e.penerangan = 'Penerangan diperlukan.'
    if (form.kos && isNaN(Number(form.kos))) e.kos = 'Kos mestilah nombor.'
    if (form.tarikh_tamat && form.tarikh_mula && form.tarikh_tamat < form.tarikh_mula)
      e.tarikh_tamat = 'Tarikh tamat mesti selepas tarikh mula.'
    setFormErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleAddRecord(e: React.FormEvent) {
    e.preventDefault()
    if (!validateForm()) return
    setIsSubmitting(true)
    try {
      await axiosInstance.post(`/vehicles/${vehicle.id}/maintenance`, {
        tarikh_mula: form.tarikh_mula,
        tarikh_tamat: form.tarikh_tamat || null,
        penerangan: form.penerangan.trim(),
        kos: form.kos ? Number(form.kos) : null,
      })
      setForm(EMPTY_FORM)
      setShowForm(false)
      await fetchRecords()
      onVehicleStatusChanged?.()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Gagal menambah rekod penyelenggaraan.'
      setFormErrors((prev) => ({ ...prev, penerangan: msg }))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleMarkSelesai(id: number) {
    setCompletingId(id)
    try {
      await axiosInstance.put(`/maintenance/${id}`, { status: 'selesai' })
      await fetchRecords()
      onVehicleStatusChanged?.()
    } catch {
      alert('Gagal mengemaskini rekod penyelenggaraan.')
    } finally {
      setCompletingId(null)
    }
  }

  function handleFormChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (formErrors[name as keyof MaintenanceForm]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Rekod Penyelenggaraan</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {vehicle.plat_nombor} — {vehicle.jenis}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Tutup"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scroll body */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
          {/* Butang tambah */}
          {!showForm && (
            <button
              onClick={() => { setShowForm(true); setForm(EMPTY_FORM); setFormErrors({}) }}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Rekod Penyelenggaraan
            </button>
          )}

          {/* Borang tambah rekod */}
          {showForm && (
            <form onSubmit={handleAddRecord} className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-blue-800">Rekod Baru</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Tarikh Mula <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="tarikh_mula"
                    value={form.tarikh_mula}
                    onChange={handleFormChange}
                    className={`w-full rounded border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                      formErrors.tarikh_mula ? 'border-red-400' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.tarikh_mula && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.tarikh_mula}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tarikh Tamat</label>
                  <input
                    type="date"
                    name="tarikh_tamat"
                    value={form.tarikh_tamat}
                    onChange={handleFormChange}
                    className={`w-full rounded border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                      formErrors.tarikh_tamat ? 'border-red-400' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.tarikh_tamat && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.tarikh_tamat}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Penerangan <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="penerangan"
                  value={form.penerangan}
                  onChange={handleFormChange}
                  rows={2}
                  placeholder="Huraikan jenis penyelenggaraan..."
                  className={`w-full rounded border px-2 py-1.5 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                    formErrors.penerangan ? 'border-red-400' : 'border-gray-300'
                  }`}
                />
                {formErrors.penerangan && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.penerangan}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kos (RM)</label>
                <input
                  type="number"
                  name="kos"
                  value={form.kos}
                  onChange={handleFormChange}
                  min={0}
                  step="0.01"
                  placeholder="0.00"
                  className={`w-full rounded border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                    formErrors.kos ? 'border-red-400' : 'border-gray-300'
                  }`}
                />
                {formErrors.kos && <p className="mt-1 text-xs text-red-500">{formErrors.kos}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-1.5"
                >
                  {isSubmitting && (
                    <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                  )}
                  Simpan Rekod
                </button>
              </div>
            </form>
          )}

          {/* Senarai rekod */}
          {isFetching ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : fetchError ? (
            <div className="text-center py-8 text-red-500 text-sm">{fetchError}</div>
          ) : records.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <svg className="w-10 h-10 mx-auto mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm">Tiada rekod penyelenggaraan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 break-words">{rec.penerangan}</p>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>Mula: {formatDate(rec.tarikh_mula)}</span>
                        {rec.tarikh_tamat && <span>Tamat: {formatDate(rec.tarikh_tamat)}</span>}
                        {rec.kos != null && (
                          <span>
                            Kos: RM{' '}
                            {Number(rec.kos).toLocaleString('ms-MY', { minimumFractionDigits: 2 })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {/* Badge status */}
                      {rec.status === 'selesai' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                          Selesai
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                          Dalam Proses
                        </span>
                      )}

                      {/* Butang mark selesai */}
                      {rec.status === 'dalam_proses' && (
                        <button
                          onClick={() => handleMarkSelesai(rec.id)}
                          disabled={completingId === rec.id}
                          className="text-xs font-medium text-green-600 hover:text-green-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                        >
                          {completingId === rec.id ? (
                            <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                            </svg>
                          ) : (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                          Mark Selesai
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-200 shrink-0 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
