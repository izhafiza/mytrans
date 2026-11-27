import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import BookingForm, { type BookingFormData } from '../components/bookings/BookingForm'
import BookingDetail from '../components/bookings/BookingDetail'
import AssignForm, { type AssignFormData } from '../components/bookings/AssignForm'
import ApprovalForm, { type ApprovalFormData } from '../components/bookings/ApprovalForm'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../lib/axios'
import type { Booking, BookingStatus, UserRole } from '../types'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<BookingStatus, string> = {
  menunggu_penyelia:    'Menunggu Penyelia',
  menunggu_pegawai:     'Menunggu Pegawai Kenderaan',
  menunggu_pengesahan:  'Menunggu Pengesahan',
  disahkan:             'Disahkan',
  ditolak:              'Ditolak',
  dibatalkan:           'Dibatalkan',
}

const STATUS_BADGE: Record<BookingStatus, string> = {
  menunggu_penyelia:    'bg-yellow-100 text-yellow-800',
  menunggu_pegawai:     'bg-orange-100 text-orange-800',
  menunggu_pengesahan:  'bg-blue-100 text-blue-800',
  disahkan:             'bg-green-100 text-green-800',
  ditolak:              'bg-red-100 text-red-800',
  dibatalkan:           'bg-gray-100 text-gray-600',
}

const ALL_STATUSES: BookingStatus[] = [
  'menunggu_penyelia', 'menunggu_pegawai', 'menunggu_pengesahan',
  'disahkan', 'ditolak', 'dibatalkan',
]

function formatDT(dt: string): string {
  if (!dt) return '-'
  const d = new Date(dt)
  return d.toLocaleString('ms-MY', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ─── Komponen ─────────────────────────────────────────────────────────────────

type ModalState =
  | { type: 'none' }
  | { type: 'new_booking' }
  | { type: 'detail'; booking: Booking }
  | { type: 'approve'; booking: Booking }
  | { type: 'reject'; booking: Booking }
  | { type: 'assign'; booking: Booking }
  | { type: 'confirm'; booking: Booking }
  | { type: 'cancel'; booking: Booking }

/**
 * BookingsPage — halaman utama modul tempahan kenderaan.
 * Paparan dan tindakan berbeza mengikut peranan pengguna.
 */
export default function BookingsPage() {
  const { user } = useAuth()
  const role: UserRole = (user?.role?.name ?? 'pemohon') as UserRole

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>({ type: 'none' })
  const [filterStatus, setFilterStatus] = useState<BookingStatus | ''>('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')

  // ─── Muat senarai tempahan ──────────────────────────────────────────────────

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.set('status', filterStatus)
      if (filterFrom) params.set('from', filterFrom)
      if (filterTo)   params.set('to', filterTo)
      const res = await axiosInstance.get(`/bookings?${params.toString()}`)
      setBookings(res.data)
    } catch {
      setError('Gagal memuatkan senarai tempahan. Sila cuba semula.')
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterFrom, filterTo])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  // ─── Muat butiran penuh satu tempahan (dengan approvals) ───────────────────

  async function fetchDetail(id: number): Promise<Booking> {
    const res = await axiosInstance.get(`/bookings/${id}`)
    return res.data
  }

  async function openDetail(booking: Booking) {
    try {
      const full = await fetchDetail(booking.id)
      setModal({ type: 'detail', booking: full })
    } catch {
      setError('Gagal memuatkan butiran tempahan.')
    }
  }

  // ─── Tindakan API ──────────────────────────────────────────────────────────

  async function handleNewBooking(data: BookingFormData) {
    setActionLoading(true)
    try {
      // Tukar datetime-local ke format YYYY-MM-DD HH:mm:ss
      const payload = {
        ...data,
        tarikh_mula:  data.tarikh_mula.replace('T', ' ') + ':00',
        tarikh_tamat: data.tarikh_tamat.replace('T', ' ') + ':00',
        anggaran_km: data.anggaran_km !== '' ? Number(data.anggaran_km) : null,
        bilangan_penumpang: Number(data.bilangan_penumpang),
      }
      await axiosInstance.post('/bookings', payload)
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Gagal menghantar tempahan.'
      setError(msg)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleApprove(data: ApprovalFormData) {
    if (modal.type !== 'approve') return
    setActionLoading(true)
    try {
      await axiosInstance.post(`/bookings/${modal.booking.id}/approve`, { catatan: data.catatan })
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Gagal meluluskan tempahan.')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleReject(data: ApprovalFormData) {
    if (modal.type !== 'reject') return
    setActionLoading(true)
    try {
      await axiosInstance.post(`/bookings/${modal.booking.id}/reject`, { catatan: data.catatan })
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Gagal menolak tempahan.')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleAssign(data: AssignFormData) {
    if (modal.type !== 'assign') return
    setActionLoading(true)
    try {
      await axiosInstance.post(`/bookings/${modal.booking.id}/assign`, {
        vehicle_id: data.vehicle_id || null,
        driver_id:  data.driver_id  || null,
        catatan:    data.catatan    || null,
      })
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Gagal menetapkan kenderaan.')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleConfirm(bookingId: number) {
    setActionLoading(true)
    try {
      await axiosInstance.post(`/bookings/${bookingId}/confirm`)
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Gagal mengesahkan tempahan.')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCancel(bookingId: number) {
    setActionLoading(true)
    try {
      await axiosInstance.post(`/bookings/${bookingId}/cancel`)
      setModal({ type: 'none' })
      fetchBookings()
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Gagal membatalkan tempahan.')
    } finally {
      setActionLoading(false)
    }
  }

  // ─── Tajuk halaman mengikut peranan ────────────────────────────────────────

  const pageTitle =
    role === 'penyelia'          ? 'Kelulusan Tempahan'
    : role === 'pegawai_kenderaan' ? 'Penugasan Kenderaan'
    : role === 'pentadbir'         ? 'Semua Tempahan'
    : 'Tempahan Saya'

  const pageDesc =
    role === 'penyelia'          ? 'Semak dan luluskan atau tolak permohonan tempahan bawahan.'
    : role === 'pegawai_kenderaan' ? 'Tetapkan kenderaan dan pemandu untuk tempahan yang diluluskan.'
    : role === 'pentadbir'         ? 'Paparan dan pengurusan semua rekod tempahan dalam sistem.'
    : 'Urus permohonan tempahan kenderaan anda.'

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Layout>
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
            <p className="text-sm text-gray-500 mt-1">{pageDesc}</p>
          </div>
          {role === 'pemohon' && (
            <button
              onClick={() => setModal({ type: 'new_booking' })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tempahan Baru
            </button>
          )}
        </div>

        {/* Ralat */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-4 text-red-400 hover:text-red-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Penapis (hanya pentadbir) */}
        {role === 'pentadbir' && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-4 flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as BookingStatus | '')}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Status</option>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Dari Tarikh</label>
              <input
                type="date"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Hingga Tarikh</label>
              <input
                type="date"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => { setFilterStatus(''); setFilterFrom(''); setFilterTo('') }}
              className="px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors"
            >
              Padam Penapis
            </button>
          </div>
        )}

        {/* Jadual / Senarai Tempahan */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="text-center py-16 text-gray-400">
              <svg className="animate-spin mx-auto h-8 w-8 mb-3" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Memuatkan tempahan...
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <svg className="mx-auto h-10 w-10 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="font-medium text-gray-500">Tiada rekod tempahan ditemui.</p>
              {role === 'pemohon' && (
                <p className="text-sm mt-1">Klik "Tempahan Baru" untuk membuat permohonan.</p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">#</th>
                    {(role === 'penyelia' || role === 'pegawai_kenderaan' || role === 'pentadbir') && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Pemohon</th>
                    )}
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Destinasi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Tarikh Mula</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Tarikh Tamat</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Jenis</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {bookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => openDetail(booking)}
                    >
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{booking.id}</td>
                      {(role === 'penyelia' || role === 'pegawai_kenderaan' || role === 'pentadbir') && (
                        <td className="px-4 py-3 text-gray-700">
                          <div>{booking.user?.name ?? '-'}</div>
                          <div className="text-xs text-gray-400">{booking.user?.jabatan}</div>
                        </td>
                      )}
                      <td className="px-4 py-3 text-gray-800 font-medium max-w-[160px] truncate">{booking.destinasi}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDT(booking.tarikh_mula)}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDT(booking.tarikh_tamat)}</td>
                      <td className="px-4 py-3 text-gray-600">{booking.jenis_kenderaan}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_BADGE[booking.status]}`}>
                          {STATUS_LABEL[booking.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {/* Penyelia: Lulus / Tolak */}
                          {(role === 'penyelia' || (role === 'pentadbir' && booking.status === 'menunggu_penyelia')) && booking.status === 'menunggu_penyelia' && (
                            <>
                              <button
                                onClick={() => setModal({ type: 'approve', booking })}
                                className="px-2.5 py-1 rounded text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
                              >
                                Lulus
                              </button>
                              <button
                                onClick={() => setModal({ type: 'reject', booking })}
                                className="px-2.5 py-1 rounded text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
                              >
                                Tolak
                              </button>
                            </>
                          )}
                          {/* Pegawai Kenderaan: Assign */}
                          {(role === 'pegawai_kenderaan' || (role === 'pentadbir' && booking.status === 'menunggu_pegawai')) && booking.status === 'menunggu_pegawai' && (
                            <button
                              onClick={() => setModal({ type: 'assign', booking })}
                              className="px-2.5 py-1 rounded text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors"
                            >
                              Assign
                            </button>
                          )}
                          {/* Pemohon: Sahkan */}
                          {role === 'pemohon' && booking.status === 'menunggu_pengesahan' && (
                            <button
                              onClick={() => setModal({ type: 'confirm', booking })}
                              className="px-2.5 py-1 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                            >
                              Sahkan
                            </button>
                          )}
                          {/* Pemohon: Batalkan (jika belum ditolak/dibatalkan) */}
                          {role === 'pemohon' && !['ditolak', 'dibatalkan', 'disahkan'].includes(booking.status) && (
                            <button
                              onClick={() => setModal({ type: 'cancel', booking })}
                              className="px-2.5 py-1 rounded text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                            >
                              Batal
                            </button>
                          )}
                          {/* Butang lihat butiran */}
                          <button
                            onClick={() => openDetail(booking)}
                            className="px-2.5 py-1 rounded text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                          >
                            Lihat
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ─── Modal: Borang Tempahan Baru ─────────────────────────────────── */}
      {modal.type === 'new_booking' && (
        <BookingForm
          onSubmit={handleNewBooking}
          onCancel={() => setModal({ type: 'none' })}
          isLoading={actionLoading}
        />
      )}

      {/* ─── Modal: Butiran Tempahan ──────────────────────────────────────── */}
      {modal.type === 'detail' && (
        <BookingDetail
          booking={modal.booking}
          currentRole={role}
          currentUserId={user?.id ?? 0}
          onApprove={() => setModal({ type: 'approve', booking: modal.booking })}
          onReject={()  => setModal({ type: 'reject',  booking: modal.booking })}
          onAssign={() => setModal({ type: 'assign',  booking: modal.booking })}
          onConfirm={() => handleConfirm(modal.booking.id)}
          onCancel={() => setModal({ type: 'cancel',  booking: modal.booking })}
          onClose={() => setModal({ type: 'none' })}
          isLoading={actionLoading}
        />
      )}

      {/* ─── Modal: Kelulusan Penyelia ────────────────────────────────────── */}
      {modal.type === 'approve' && (
        <ApprovalForm
          mode="lulus_sahaja"
          title="Lulus Tempahan"
          onSubmit={handleApprove}
          onCancel={() => setModal({ type: 'none' })}
          isLoading={actionLoading}
        />
      )}

      {/* ─── Modal: Tolak ─────────────────────────────────────────────────── */}
      {modal.type === 'reject' && (
        <ApprovalForm
          mode="tolak_sahaja"
          title="Tolak Tempahan"
          onSubmit={handleReject}
          onCancel={() => setModal({ type: 'none' })}
          isLoading={actionLoading}
        />
      )}

      {/* ─── Modal: Assign Kenderaan & Pemandu ───────────────────────────── */}
      {modal.type === 'assign' && (
        <AssignForm
          booking={modal.booking}
          onSubmit={handleAssign}
          onCancel={() => setModal({ type: 'none' })}
          isLoading={actionLoading}
        />
      )}

      {/* ─── Modal: Sahkan Tempahan ───────────────────────────────────────── */}
      {modal.type === 'confirm' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Sahkan Tempahan</h2>
            <p className="text-sm text-gray-600">
              Anda akan mengesahkan penerimaan kenderaan <strong>{modal.booking.vehicle?.plat_nombor}</strong> untuk
              perjalanan ke <strong>{modal.booking.destinasi}</strong>. Teruskan?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModal({ type: 'none' })}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleConfirm(modal.booking.id)}
                disabled={actionLoading}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {actionLoading && (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
                Ya, Sahkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Batalkan Tempahan ─────────────────────────────────────── */}
      {modal.type === 'cancel' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Batalkan Tempahan</h2>
            <p className="text-sm text-gray-600">
              Adakah anda pasti ingin membatalkan tempahan ke <strong>{modal.booking.destinasi}</strong>?
              Tindakan ini tidak boleh diundur.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModal({ type: 'none' })}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                Tidak
              </button>
              <button
                onClick={() => handleCancel(modal.booking.id)}
                disabled={actionLoading}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {actionLoading && (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
