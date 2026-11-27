import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../lib/axios'
import type { Notification } from '../types'

interface UnreadResponse {
  unread_count: number
  notifications: Notification[]
}

/** Format masa relatif dalam Bahasa Melayu */
function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)

  if (minutes < 1) return 'Baru sahaja'
  if (minutes < 60) return `${minutes} minit lepas`
  if (hours < 24) return `${hours} jam lepas`
  return `${days} hari lepas`
}

/**
 * NotificationBell — ikon loceng di navbar dengan dropdown 5 notifikasi terbaru.
 * Polling setiap 30 saat untuk semak notifikasi baru.
 */
export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const dropdownRef = useRef<HTMLDivElement>(null)

  // ─── Ambil data unread dari API ─────────────────────────────────────────────

  const fetchUnread = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get<UnreadResponse>('/notifications/unread')
      setUnreadCount(data.unread_count)
      setNotifications(data.notifications)
    } catch {
      // Senyap — jangan ganggu UX jika polling gagal
    }
  }, [])

  // Muat pertama kali dan polling setiap 30 saat
  useEffect(() => {
    fetchUnread()
    const interval = setInterval(fetchUnread, 30_000)
    return () => clearInterval(interval)
  }, [fetchUnread])

  // Tutup dropdown bila klik luar
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // ─── Tindakan ───────────────────────────────────────────────────────────────

  async function handleMarkAllAsRead() {
    try {
      await axiosInstance.patch('/notifications/read-all')
      setUnreadCount(0)
      setNotifications((prev) => prev.map((n) => ({ ...n, dibaca: true })))
    } catch {
      //
    }
  }

  async function handleClickNotification(notification: Notification) {
    if (!notification.dibaca) {
      try {
        await axiosInstance.patch(`/notifications/${notification.id}/read`)
        setUnreadCount((c) => Math.max(0, c - 1))
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, dibaca: true } : n))
        )
      } catch {
        //
      }
    }
    setOpen(false)
    navigate('/bookings')
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Butang loceng */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifikasi"
        className="relative p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
      >
        {/* Ikon loceng SVG */}
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Badge bilangan belum dibaca */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold leading-none px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          {/* Header dropdown */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Notifikasi</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              >
                Tandakan Semua Dibaca
              </button>
            )}
          </div>

          {/* Senarai notifikasi */}
          <ul className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-gray-500">
                Tiada notifikasi
              </li>
            ) : (
              notifications.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => handleClickNotification(n)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex gap-3 items-start ${
                      !n.dibaca ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    {/* Dot belum dibaca */}
                    <span className="mt-1.5 shrink-0">
                      {!n.dibaca ? (
                        <span className="block w-2 h-2 rounded-full bg-blue-500" />
                      ) : (
                        <span className="block w-2 h-2 rounded-full bg-transparent" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium truncate ${!n.dibaca ? 'text-gray-900' : 'text-gray-700'}`}>
                        {n.tajuk}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {n.mesej}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{formatRelativeTime(n.created_at)}</p>
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>

          {/* Footer dropdown */}
          <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50">
            <button
              onClick={() => { setOpen(false); navigate('/notifications') }}
              className="w-full text-center text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              Lihat Semua Notifikasi
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
