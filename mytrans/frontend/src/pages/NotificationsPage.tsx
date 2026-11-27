import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../lib/axios'
import Layout from '../components/Layout'
import type { Notification, PaginatedResponse } from '../types'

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
 * NotificationsPage — halaman semua notifikasi dengan pagination dan tandakan dibaca.
 */
export default function NotificationsPage() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [markingAll, setMarkingAll] = useState(false)

  // ─── Ambil data notifikasi ──────────────────────────────────────────────────

  const fetchNotifications = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get<PaginatedResponse<Notification>>(
        `/notifications?page=${page}`
      )
      setNotifications(data.data)
      setCurrentPage(data.current_page)
      setLastPage(data.last_page)
    } catch {
      //
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications(1)
  }, [fetchNotifications])

  // ─── Tindakan ───────────────────────────────────────────────────────────────

  async function handleMarkAllAsRead() {
    setMarkingAll(true)
    try {
      await axiosInstance.patch('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, dibaca: true })))
    } catch {
      //
    } finally {
      setMarkingAll(false)
    }
  }

  async function handleClickNotification(n: Notification) {
    if (!n.dibaca) {
      try {
        await axiosInstance.patch(`/notifications/${n.id}/read`)
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, dibaca: true } : item))
        )
      } catch {
        //
      }
    }
    navigate('/bookings')
  }

  // ─── Bilangan belum dibaca ──────────────────────────────────────────────────

  const unreadCount = notifications.filter((n) => !n.dibaca).length

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        {/* Heading */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Notifikasi</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-gray-500 mt-0.5">{unreadCount} belum dibaca</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              disabled={markingAll}
              className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50"
            >
              {markingAll ? 'Memproses...' : 'Tandakan Semua Dibaca'}
            </button>
          )}
        </div>

        {/* Senarai notifikasi */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-700">Tiada notifikasi</p>
              <p className="text-xs text-gray-500 mt-1">Anda akan menerima notifikasi apabila status tempahan berubah.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {notifications.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => handleClickNotification(n)}
                    className={`w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors flex gap-3 items-start group ${
                      !n.dibaca ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    {/* Dot status */}
                    <span className="mt-2 shrink-0">
                      {!n.dibaca ? (
                        <span className="block w-2.5 h-2.5 rounded-full bg-blue-500" />
                      ) : (
                        <span className="block w-2.5 h-2.5 rounded-full bg-gray-200" />
                      )}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold ${!n.dibaca ? 'text-gray-900' : 'text-gray-700'}`}>
                          {n.tajuk}
                        </p>
                        <span className="text-xs text-gray-400 shrink-0 mt-0.5">
                          {formatRelativeTime(n.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                        {n.mesej}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pagination */}
        {lastPage > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => fetchNotifications(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Sebelum
            </button>
            <span className="text-sm text-gray-600">
              Halaman {currentPage} / {lastPage}
            </span>
            <button
              onClick={() => fetchNotifications(currentPage + 1)}
              disabled={currentPage >= lastPage}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Seterusnya →
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
