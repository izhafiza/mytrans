import { useState, type FormEvent } from 'react'

export type ApprovalAction = 'luluskan' | 'tolak'

export interface ApprovalFormData {
  tindakan: ApprovalAction
  catatan: string
}

interface ApprovalFormProps {
  /** Jika 'lulus_sahaja', hanya pilihan Lulus dipapar (tiada radio) */
  mode?: 'lulus_tolak' | 'lulus_sahaja' | 'tolak_sahaja'
  title?: string
  onSubmit: (data: ApprovalFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

/**
 * ApprovalForm — modal untuk Penyelia lulus atau tolak tempahan.
 *
 * Mode 'lulus_tolak' (lalai): papar radio Lulus / Tolak.
 * Mode 'lulus_sahaja':        hanya butang Lulus (penyelia sahaja).
 * Mode 'tolak_sahaja':        hanya butang Tolak (catatan wajib).
 */
export default function ApprovalForm({
  mode = 'lulus_tolak',
  title = 'Tindakan Kelulusan',
  onSubmit,
  onCancel,
  isLoading = false,
}: ApprovalFormProps) {
  const defaultAction: ApprovalAction = mode === 'tolak_sahaja' ? 'tolak' : 'luluskan'
  const [tindakan, setTindakan] = useState<ApprovalAction>(defaultAction)
  const [catatan, setCatatan] = useState('')
  const [catatanError, setCatatanError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    // Catatan wajib jika tolak
    if (tindakan === 'tolak' && !catatan.trim()) {
      setCatatanError('Catatan wajib diisi apabila menolak tempahan.')
      return
    }

    await onSubmit({ tindakan, catatan: catatan.trim() })
  }

  const isLulus = tindakan === 'luluskan'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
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

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Radio Lulus / Tolak (hanya jika mode lulus_tolak) */}
          {mode === 'lulus_tolak' && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Tindakan <span className="text-red-500">*</span></p>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tindakan"
                    value="luluskan"
                    checked={tindakan === 'luluskan'}
                    onChange={() => { setTindakan('luluskan'); setCatatanError('') }}
                    className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-green-700">Lulus</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tindakan"
                    value="tolak"
                    checked={tindakan === 'tolak'}
                    onChange={() => setTindakan('tolak')}
                    className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                  />
                  <span className="text-sm font-medium text-red-700">Tolak</span>
                </label>
              </div>
            </div>
          )}

          {/* Paparan maklumat tindakan apabila mode tetap */}
          {mode === 'lulus_sahaja' && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-800">
              Anda akan <strong>meluluskan</strong> tempahan ini untuk diteruskan.
            </div>
          )}
          {mode === 'tolak_sahaja' && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm text-red-800">
              Anda akan <strong>menolak</strong> tempahan ini. Catatan adalah wajib.
            </div>
          )}

          {/* Catatan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catatan
              {(!isLulus || mode === 'tolak_sahaja') && (
                <span className="text-red-500 ml-1">*</span>
              )}
              {isLulus && mode !== 'tolak_sahaja' && (
                <span className="ml-1 text-xs text-gray-400">(pilihan)</span>
              )}
            </label>
            <textarea
              value={catatan}
              onChange={(e) => { setCatatan(e.target.value); if (catatanError) setCatatanError('') }}
              rows={3}
              placeholder={
                tindakan === 'tolak'
                  ? 'Nyatakan sebab penolakan...'
                  : 'Catatan tambahan (pilihan)...'
              }
              className={`w-full rounded-lg border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${catatanError ? 'border-red-400' : 'border-gray-300'}`}
            />
            {catatanError && <p className="mt-1 text-xs text-red-500">{catatanError}</p>}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-1">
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
              className={`px-5 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-60 flex items-center gap-2 ${
                tindakan === 'tolak'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              {tindakan === 'luluskan' ? 'Lulus Tempahan' : 'Tolak Tempahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
