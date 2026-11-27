import type { ReactNode } from 'react'
import type { Booking, BookingStatus, UserRole } from '../../types'

interface BookingDetailProps {
  booking: Booking
  currentRole: UserRole
  currentUserId: number
  onApprove?: () => void
  onReject?: () => void
  onAssign?: () => void
  onConfirm?: () => void
  onCancel?: () => void
  onClose: () => void
  isLoading?: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<BookingStatus, string> = {
  menunggu_penyelia:    'Menunggu Penyelia',
  menunggu_pegawai:     'Menunggu Pegawai Kenderaan',
  menunggu_pengesahan:  'Menunggu Pengesahan Pemohon',
  disahkan:             'Disahkan',
  ditolak:              'Ditolak',
  dibatalkan:           'Dibatalkan',
}

const STATUS_COLOR: Record<BookingStatus, string> = {
  menunggu_penyelia:    'bg-yellow-100 text-yellow-800',
  menunggu_pegawai:     'bg-orange-100 text-orange-800',
  menunggu_pengesahan:  'bg-blue-100 text-blue-800',
  disahkan:             'bg-green-100 text-green-800',
  ditolak:              'bg-red-100 text-red-800',
  dibatalkan:           'bg-gray-100 text-gray-600',
}

const TINDAKAN_LABEL: Record<string, string> = {
  hantar:    'Tempahan Dihantar',
  luluskan:  'Diluluskan',
  tolak:     'Ditolak',
  assign:    'Kenderaan & Pemandu Ditetapkan',
  sahkan:    'Disahkan oleh Pemohon',
  batalkan:  'Dibatalkan',
}

const TINDAKAN_COLOR: Record<string, string> = {
  hantar:   'bg-blue-100 text-blue-700',
  luluskan: 'bg-green-100 text-green-700',
  tolak:    'bg-red-100 text-red-700',
  assign:   'bg-purple-100 text-purple-700',
  sahkan:   'bg-green-100 text-green-700',
  batalkan: 'bg-gray-100 text-gray-600',
}

function formatDT(dt: string): string {
  if (!dt) return '-'
  const d = new Date(dt)
  return d.toLocaleString('ms-MY', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex gap-3 py-2 border-b border-gray-100 last:border-0">
      <span className="w-44 shrink-0 text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 font-medium">{value ?? '-'}</span>
    </div>
  )
}

/**
 * BookingDetail — panel/modal butiran lengkap tempahan dengan
 * timeline alur kelulusan dan butang tindakan mengikut peranan.
 */
export default function BookingDetail({
  booking,
  currentRole,
  currentUserId,
  onApprove,
  onReject,
  onAssign,
  onConfirm,
  onCancel,
  onClose,
  isLoading = false,
}: BookingDetailProps) {

  const isOwner = booking.user_id === currentUserId

  // Tentukan butang yang perlu dipaparkan berdasarkan status dan peranan
  const canApprove =
    booking.status === 'menunggu_penyelia' &&
    (currentRole === 'penyelia' || currentRole === 'pentadbir')

  const canReject =
    !['disahkan', 'ditolak', 'dibatalkan'].includes(booking.status) &&
    (currentRole === 'penyelia' || currentRole === 'pegawai_kenderaan' || currentRole === 'pentadbir')

  const canAssign =
    booking.status === 'menunggu_pegawai' &&
    (currentRole === 'pegawai_kenderaan' || currentRole === 'pentadbir')

  const canConfirm =
    booking.status === 'menunggu_pengesahan' &&
    (isOwner || currentRole === 'pentadbir')

  const canCancel =
    !['ditolak', 'dibatalkan'].includes(booking.status) &&
    (isOwner || currentRole === 'pentadbir')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Butiran Tempahan #{booking.id}</h2>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[booking.status]}`}>
              {STATUS_LABEL[booking.status]}
            </span>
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

        <div className="px-6 py-5 space-y-6">

          {/* Maklumat Perjalanan */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Maklumat Perjalanan
            </h3>
            <div className="bg-gray-50 rounded-lg px-4 divide-y divide-gray-100">
              <InfoRow label="Pemohon" value={booking.user?.name ?? `ID: ${booking.user_id}`} />
              <InfoRow label="Jabatan" value={booking.user?.jabatan} />
              <InfoRow label="Destinasi" value={booking.destinasi} />
              <InfoRow label="Tujuan" value={booking.tujuan} />
              <InfoRow label="Tarikh Mula" value={formatDT(booking.tarikh_mula)} />
              <InfoRow label="Tarikh Tamat" value={formatDT(booking.tarikh_tamat)} />
              <InfoRow label="Bilangan Penumpang" value={booking.bilangan_penumpang} />
              <InfoRow label="Jenis Kenderaan" value={booking.jenis_kenderaan} />
              <InfoRow label="Perlukan Pemandu" value={booking.perlukan_pemandu ? 'Ya' : 'Tidak'} />
              <InfoRow label="Anggaran KM" value={booking.anggaran_km ? `${booking.anggaran_km} km` : '-'} />
              {booking.catatan_pemohon && (
                <InfoRow label="Catatan Pemohon" value={booking.catatan_pemohon} />
              )}
              <InfoRow label="Tarikh Hantar" value={formatDT(booking.created_at)} />
            </div>
          </section>

          {/* Maklumat Kenderaan & Pemandu (jika sudah diassign) */}
          {(booking.vehicle || booking.driver) && (
            <section>
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                Kenderaan &amp; Pemandu
              </h3>
              <div className="bg-gray-50 rounded-lg px-4 divide-y divide-gray-100">
                {booking.vehicle && (
                  <>
                    <InfoRow label="Kenderaan" value={`${booking.vehicle.plat_nombor} — ${booking.vehicle.jenis}`} />
                    <InfoRow label="Kapasiti" value={`${booking.vehicle.kapasiti} penumpang`} />
                  </>
                )}
                {booking.driver && (
                  <>
                    <InfoRow label="Pemandu" value={booking.driver.nama} />
                    <InfoRow label="No. Telefon Pemandu" value={booking.driver.no_telefon} />
                  </>
                )}
              </div>
            </section>
          )}

          {/* Timeline Kelulusan */}
          {booking.approvals && booking.approvals.length > 0 && (
            <section>
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                Rekod Alur Kelulusan
              </h3>
              <ol className="relative ml-3 border-l border-gray-200 space-y-4">
                {booking.approvals.map((approval) => (
                  <li key={approval.id} className="ml-5">
                    <span className="absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-100 ring-4 ring-white">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                    </span>
                    <div className="rounded-lg bg-gray-50 border border-gray-100 px-4 py-3">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${TINDAKAN_COLOR[approval.tindakan] ?? 'bg-gray-100 text-gray-600'}`}>
                          {TINDAKAN_LABEL[approval.tindakan] ?? approval.tindakan}
                        </span>
                        <span className="text-xs text-gray-400">{formatDT(approval.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-700 font-medium">
                        {approval.approver?.name ?? `ID: ${approval.approver_id}`}
                        <span className="ml-1 font-normal text-gray-500">
                          ({approval.peranan_approver})
                        </span>
                      </p>
                      {approval.catatan && (
                        <p className="mt-1 text-sm text-gray-600 italic">"{approval.catatan}"</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Butang Tindakan */}
          {(canApprove || canReject || canAssign || canConfirm || canCancel) && (
            <section className="border-t border-gray-200 pt-4">
              <div className="flex flex-wrap gap-3 justify-end">
                {canCancel && (
                  <button
                    onClick={onCancel}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    Batalkan Tempahan
                  </button>
                )}
                {canReject && !canCancel && (
                  <button
                    onClick={onReject}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    Tolak
                  </button>
                )}
                {canReject && canCancel && (
                  <button
                    onClick={onReject}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors disabled:opacity-50"
                  >
                    Tolak
                  </button>
                )}
                {canApprove && (
                  <button
                    onClick={onApprove}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    Lulus Tempahan
                  </button>
                )}
                {canAssign && (
                  <button
                    onClick={onAssign}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-50"
                  >
                    Tetapkan Kenderaan &amp; Pemandu
                  </button>
                )}
                {canConfirm && (
                  <button
                    onClick={onConfirm}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Sahkan Tempahan
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
