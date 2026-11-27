import { useState, useEffect, useCallback, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { EventClickArg } from '@fullcalendar/core'
import Layout from '../components/Layout'
import axiosInstance from '../lib/axios'
import type { Vehicle } from '../types'

// ─── Jenis Data ────────────────────────────────────────────────────────────────

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  color: string
  extendedProps: {
    booking_id: number
    status: string
    destinasi: string
    pemohon: string
    kenderaan: string
    pemandu: string
  }
}

// ─── Status warna dan label ────────────────────────────────────────────────────

const STATUS_INFO: Record<string, { label: string; color: string }> = {
  disahkan:            { label: 'Disahkan',              color: '#16a34a' },
  menunggu_pengesahan: { label: 'Menunggu Pengesahan',   color: '#ca8a04' },
  menunggu_pegawai:    { label: 'Menunggu Pegawai',      color: '#2563eb' },
  menunggu_penyelia:   { label: 'Menunggu Penyelia',     color: '#9333ea' },
  ditolak:             { label: 'Ditolak',               color: '#dc2626' },
  dibatalkan:          { label: 'Dibatalkan',            color: '#6b7280' },
}

function formatDT(dt: string): string {
  if (!dt) return '-'
  return new Date(dt).toLocaleString('ms-MY', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ─── Komponen ──────────────────────────────────────────────────────────────────

/**
 * CalendarPage — paparan kalendar interaktif penggunaan kenderaan.
 * Menggunakan FullCalendar dengan views harian, mingguan, dan bulanan.
 */
export default function CalendarPage() {
  const calendarRef = useRef<FullCalendar>(null)

  const [events, setEvents]           = useState<CalendarEvent[]>([])
  const [vehicles, setVehicles]       = useState<Vehicle[]>([])
  const [filterVehicle, setFilterVehicle] = useState('')
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [dateRange, setDateRange]     = useState<{ from: string; to: string } | null>(null)

  // ─── Muat senarai kenderaan untuk dropdown ──────────────────────────────────

  useEffect(() => {
    axiosInstance.get('/vehicles')
      .then(res => setVehicles(res.data))
      .catch(() => { /* gagal tidak kritikal */ })
  }, [])

  // ─── Muat events kalendar ────────────────────────────────────────────────────

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (dateRange?.from) params.set('from', dateRange.from)
      if (dateRange?.to)   params.set('to',   dateRange.to)
      if (filterVehicle)   params.set('vehicle_id', filterVehicle)
      const res = await axiosInstance.get(`/schedule/calendar?${params.toString()}`)
      setEvents(res.data)
    } catch {
      setError('Gagal memuatkan data kalendar. Sila cuba semula.')
    } finally {
      setLoading(false)
    }
  }, [dateRange, filterVehicle])

  useEffect(() => {
    if (dateRange) fetchEvents()
  }, [fetchEvents, dateRange])

  // ─── Handle klik event ────────────────────────────────────────────────────────

  function handleEventClick(info: EventClickArg) {
    setSelectedEvent(info.event as unknown as CalendarEvent)
  }

  // ─── Handle tukar bulan/minggu/hari ─────────────────────────────────────────

  function handleDatesSet(arg: { startStr: string; endStr: string }) {
    const from = arg.startStr.substring(0, 10)
    const to   = arg.endStr.substring(0, 10)
    setDateRange({ from, to })
  }

  return (
    <Layout>
      <div>
        {/* ─── Tajuk halaman ─────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kalendar Penggunaan Kenderaan</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Paparan jadual tempahan dalam bentuk kalendar interaktif
            </p>
          </div>

          {/* Penapis kenderaan */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 shrink-0">Kenderaan:</label>
            <select
              value={filterVehicle}
              onChange={e => setFilterVehicle(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[180px]"
            >
              <option value="">Semua Kenderaan</option>
              {vehicles.map(v => (
                <option key={v.id} value={String(v.id)}>
                  {v.plat_nombor} — {v.jenis}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ─── Error state ─────────────────────────────────────────────────── */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ─── Loading overlay ─────────────────────────────────────────────── */}
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center rounded-xl">
              <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Memuatkan...
              </div>
            </div>
          )}

          {/* ─── FullCalendar ──────────────────────────────────────────────── */}
          <div className="bg-white rounded-xl shadow border border-gray-200 p-4">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale="ms"
              height="auto"
              headerToolbar={{
                left:   'prev,next today',
                center: 'title',
                right:  'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              buttonText={{
                today:        'Hari Ini',
                month:        'Bulan',
                week:         'Minggu',
                day:          'Hari',
              }}
              events={events}
              eventClick={handleEventClick}
              datesSet={handleDatesSet}
              eventDisplay="block"
              dayMaxEvents={4}
              moreLinkText="lagi"
              noEventsText="Tiada tempahan pada tempoh ini"
              eventTimeFormat={{
                hour:   '2-digit',
                minute: '2-digit',
                hour12: false,
              }}
            />
          </div>
        </div>

        {/* ─── Legend warna status ──────────────────────────────────────────── */}
        <div className="mt-5 bg-white rounded-xl border border-gray-200 shadow px-5 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Legenda Warna Status
          </p>
          <div className="flex flex-wrap gap-4">
            {Object.entries(STATUS_INFO).map(([key, info]) => (
              <div key={key} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: info.color }}
                />
                <span className="text-sm text-gray-700">{info.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Popup butiran event ────────────────────────────────────────────── */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header popup */}
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ backgroundColor: STATUS_INFO[selectedEvent.extendedProps.status]?.color ?? '#6b7280' }}
            >
              <div>
                <p className="text-white font-semibold text-sm">
                  Butiran Tempahan #{selectedEvent.extendedProps.booking_id}
                </p>
                <p className="text-white/80 text-xs mt-0.5">
                  {STATUS_INFO[selectedEvent.extendedProps.status]?.label ?? selectedEvent.extendedProps.status}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Kandungan popup */}
            <div className="px-5 py-4 space-y-3">
              <DetailRow label="Destinasi"   value={selectedEvent.extendedProps.destinasi} />
              <DetailRow label="Tarikh Mula" value={formatDT(selectedEvent.start)} />
              <DetailRow label="Tarikh Tamat" value={formatDT(selectedEvent.end)} />
              <DetailRow label="Pemohon"     value={selectedEvent.extendedProps.pemohon} />
              <DetailRow label="Kenderaan"   value={selectedEvent.extendedProps.kenderaan} />
              <DetailRow label="Pemandu"     value={selectedEvent.extendedProps.pemandu} />
            </div>

            {/* Butang tutup */}
            <div className="px-5 pb-5">
              <button
                onClick={() => setSelectedEvent(null)}
                className="w-full py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium text-gray-700 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

// ─── Komponen pembantu ─────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-xs font-medium text-gray-500 w-28 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-gray-900">{value || '-'}</span>
    </div>
  )
}
