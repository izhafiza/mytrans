/**
 * Jenis-jenis TypeScript untuk Sistem Tempahan Kenderaan.
 * Fail ini akan dikemaskini dalam Sub-Tugas 2 dan seterusnya.
 */

// ─── Peranan Pengguna ───────────────────────────────────────────────────────

export type UserRole =
  | 'pemohon'
  | 'penyelia'
  | 'pegawai_kenderaan'
  | 'pentadbir'

export interface Role {
  id: number
  name: UserRole
  display_name: string
}

// ─── Pengguna ───────────────────────────────────────────────────────────────

export interface User {
  id: number
  name: string
  email: string
  jabatan: string
  role: Role
  role_id: number
  is_active: boolean
  created_at?: string
}

// ─── Kenderaan ──────────────────────────────────────────────────────────────

export type VehicleStatus = 'tersedia' | 'dalam_perjalanan' | 'penyelenggaraan'

export interface Vehicle {
  id: number
  plat_nombor: string
  jenis: 'Kereta' | 'Van' | 'Bas' | 'Lori' | 'Motosikal'
  kapasiti: number
  status: VehicleStatus
  warna?: string
  tahun?: number
  catatan?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export type MaintenanceStatus = 'dalam_proses' | 'selesai'

export interface VehicleMaintenance {
  id: number
  vehicle_id: number
  vehicle?: Vehicle
  tarikh_mula: string
  tarikh_tamat?: string
  penerangan: string
  status: MaintenanceStatus
  kos?: number
  created_at?: string
  updated_at?: string
}

// ─── Pemandu ────────────────────────────────────────────────────────────────

export type DriverStatus = 'tersedia' | 'sedang_bertugas' | 'tidak_aktif'

export interface Driver {
  id: number
  nama: string
  no_lesen: string
  no_telefon: string
  status: DriverStatus
  catatan?: string
  created_at?: string
  updated_at?: string
}

// ─── Tempahan ───────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'menunggu_penyelia'
  | 'menunggu_pegawai'
  | 'menunggu_pengesahan'
  | 'disahkan'
  | 'ditolak'
  | 'dibatalkan'

export interface Booking {
  id: number
  user_id: number
  user?: User
  vehicle_id?: number
  vehicle?: Vehicle
  driver_id?: number
  driver?: Driver
  tarikh_mula: string        // ISO 8601 / YYYY-MM-DD HH:mm:ss
  tarikh_tamat: string       // ISO 8601 / YYYY-MM-DD HH:mm:ss
  destinasi: string
  tujuan: string
  bilangan_penumpang: number
  jenis_kenderaan: 'Kereta' | 'Van' | 'Bas' | 'Lori' | 'Motosikal'
  perlukan_pemandu: boolean
  anggaran_km?: number
  status: BookingStatus
  catatan_pemohon?: string
  approvals?: BookingApproval[]
  created_at: string
  updated_at: string
}

// ─── Kelulusan Tempahan ──────────────────────────────────────────────────────

export interface BookingApproval {
  id: number
  booking_id: number
  approver_id: number
  approver?: User
  peranan_approver: UserRole
  tindakan: 'hantar' | 'luluskan' | 'tolak' | 'assign' | 'sahkan' | 'batalkan'
  catatan?: string
  created_at: string
}

// ─── Notifikasi ──────────────────────────────────────────────────────────────

export interface Notification {
  id: number
  user_id: number
  tajuk: string
  mesej: string
  dibaca: boolean
  booking_id?: number
  created_at: string
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface LoginCredentials {
  email: string
  password: string
}

// ─── API Pagination ──────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

// ─── API Error ───────────────────────────────────────────────────────────────

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
