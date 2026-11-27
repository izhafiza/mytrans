import { Link } from 'react-router-dom'

/**
 * Halaman 404 — Halaman Tidak Dijumpai
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-200">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mt-4">
          Halaman Tidak Dijumpai
        </h2>
        <p className="text-gray-500 mt-2">
          Halaman yang anda cari tidak wujud atau telah dialih keluar.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Kembali ke Halaman Utama
        </Link>
      </div>
    </div>
  )
}
