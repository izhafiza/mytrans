# Sistem Tempahan Kenderaan Jabatan — Pelan Pembangunan

## Gambaran Keseluruhan

Sistem web untuk mengurus tempahan dan jadual penggunaan kenderaan jabatan. Sistem ini membolehkan kakitangan menempah kenderaan melalui alur kelulusan berperingkat, dan menyediakan paparan jadual serta laporan penggunaan kenderaan secara berpusat.

**Stack Teknologi:**
- Backend: Laravel (PHP) — REST API
- Frontend: React (Vite + TypeScript)
- Database: MySQL
- Tambahan: FullCalendar.js (kalendar), DOMPDF/Laravel Excel (laporan)

**4 Peranan Pengguna:**
1. **Pemohon** — kakitangan yang buat tempahan
2. **Penyelia Jabatan** — luluskan/tolak tempahan bawahan
3. **Pegawai Kenderaan** — assign kenderaan dan pemandu
4. **Pentadbir Sistem** — urus semua data dan pengguna

**Alur Kelulusan Tempahan:**
Pemohon buat tempahan → Penyelia Jabatan luluskan → Pegawai Kenderaan assign kenderaan & pemandu → Pemohon sahkan → Selesai

---

## Sub-Tugas

---

### Sub-Tugas 1: Persediaan Projek & Struktur Asas

**Status:** `[x] done`

**Intent:**
Mewujudkan projek Laravel dan React dari kosong, konfigurasi database, dan struktur folder projek yang akan digunakan sepanjang pembangunan.

**Expected Outcomes:**
- Projek Laravel berjalan dengan `php artisan serve`
- Projek React (Vite + TypeScript) berjalan dengan `npm run dev`
- Sambungan ke MySQL berjaya
- CORS dikonfigurasi supaya React boleh panggil Laravel API
- Folder struktur yang konsisten untuk backend dan frontend

**Todo List:**
1. Cipta projek Laravel baru dengan Composer
2. Konfigurasi fail `.env` untuk sambungan MySQL
3. Pasang pakej Laravel yang diperlukan: Sanctum (auth), DOMPDF, Laravel Excel
4. Cipta projek React dengan Vite + TypeScript
5. Pasang pakej React yang diperlukan: React Router, Axios, FullCalendar, TailwindCSS
6. Konfigurasi CORS di Laravel untuk terima request dari React
7. Konfigurasi Axios base URL di React untuk panggil Laravel API

**Relevant Context:**
- Laravel Sanctum digunakan untuk autentikasi API berasaskan token
- React berjalan di port 5173, Laravel di port 8000
- TailwindCSS untuk styling UI

---

### Sub-Tugas 2: Database Schema & Migrations

**Status:** `[x] done`

**Intent:**
Mereka bentuk dan mencipta semua jadual database yang diperlukan oleh sistem menggunakan Laravel migrations.

**Expected Outcomes:**
- Semua migration berjaya dijalankan dengan `php artisan migrate`
- Jadual database mencerminkan semua entiti sistem
- Relationship antara jadual ditetapkan dengan betul (foreign keys)
- Seeder untuk data ujian asas (kenderaan, pengguna, peranan)

**Todo List:**
1. Cipta migration untuk jadual `users` (nama, emel, kata laluan, jabatan, peranan)
2. Cipta migration untuk jadual `roles` (pemohon, penyelia, pegawai_kenderaan, pentadbir)
3. Cipta migration untuk jadual `vehicles` (plat nombor, jenis, kapasiti, status, catatan)
4. Cipta migration untuk jadual `drivers` (nama, no_lesen, no_telefon, status)
5. Cipta migration untuk jadual `bookings` (user_id, tarikh_mula, tarikh_tamat, destinasi, tujuan, bilangan_penumpang, jenis_kenderaan, perlukan_pemandu, anggaran_km, status)
6. Cipta migration untuk jadual `booking_approvals` (booking_id, approver_id, peranan_approver, tindakan, catatan, tarikh)
7. Cipta migration untuk jadual `notifications` (user_id, tajuk, mesej, dibaca, booking_id)
8. Cipta migration untuk jadual `vehicle_maintenance` (vehicle_id, tarikh, penerangan, status)
9. Jalankan migration dan cipta seeder untuk data asas

**Relevant Context:**
- Kolum `status` pada `bookings`: menunggu_penyelia, menunggu_pegawai, menunggu_pengesahan, disahkan, ditolak, dibatalkan
- Kolum `status` pada `vehicles`: tersedia, dalam_perjalanan, penyelenggaraan
- Kolum `peranan` pada `users` merujuk jadual `roles`

---

### Sub-Tugas 3: Autentikasi & Pengurusan Peranan

**Status:** `[x] done`

**Intent:**
Membina sistem log masuk dan kawalan akses berasaskan peranan (RBAC) untuk memastikan setiap pengguna hanya boleh akses fungsi yang dibenarkan.

**Expected Outcomes:**
- API endpoint log masuk dan log keluar berfungsi
- Token Sanctum dikembalikan selepas log masuk berjaya
- Middleware untuk periksa peranan berfungsi (hanya penyelia boleh luluskan, dsb.)
- React menyimpan token dan hanta ia dalam header setiap request
- Halaman protected redirect ke halaman log masuk jika tiada token
- Route berbeza dipaparkan mengikut peranan pengguna

**Todo List:**
1. Konfigurasi Laravel Sanctum untuk API token authentication
2. Cipta `AuthController` dengan method login, logout, dan me (ambil data pengguna semasa)
3. Cipta middleware `CheckRole` untuk periksa peranan pengguna
4. Cipta API routes untuk auth dilindungi oleh Sanctum
5. Bina halaman Log Masuk di React (borang emel + kata laluan)
6. Simpan token dalam localStorage selepas log masuk berjaya
7. Cipta `AuthContext` di React untuk kongsi maklumat pengguna ke seluruh aplikasi
8. Cipta komponen `ProtectedRoute` yang redirect ke log masuk jika tiada sesi
9. Paparkan menu navigasi berbeza mengikut peranan pengguna

**Relevant Context:**
- `AuthController` berada dalam `app/Http/Controllers/Api/`
- `CheckRole` middleware berada dalam `app/Http/Middleware/`
- React `AuthContext` menggunakan React Context API

---

### Sub-Tugas 4: Pengurusan Kenderaan

**Status:** `[x] done`

**Intent:**
Membina modul untuk Pegawai Kenderaan dan Pentadbir mengurus fleet kenderaan jabatan, termasuk tambah, kemaskini, papar, dan rekod penyelenggaraan.

**Expected Outcomes:**
- Pegawai Kenderaan dan Pentadbir boleh tambah kenderaan baru
- Senarai kenderaan dengan status semasa boleh dilihat
- Kenderaan boleh dikemaskini atau dinyahaktifkan
- Rekod penyelenggaraan boleh dimasukkan dan dilihat
- Kenderaan yang dalam penyelenggaraan tidak boleh ditempah

**Todo List:**
1. Cipta `VehicleController` dengan CRUD operations (index, store, show, update, destroy)
2. Cipta `VehicleMaintenanceController` untuk rekod penyelenggaraan
3. Cipta API routes untuk kenderaan (dilindungi oleh middleware peranan)
4. Cipta halaman Senarai Kenderaan di React (dengan penapis status)
5. Cipta borang Tambah/Kemaskini Kenderaan di React
6. Cipta halaman Rekod Penyelenggaraan per kenderaan
7. Papar badge status kenderaan (tersedia/dalam perjalanan/penyelenggaraan)

**Relevant Context:**
- Hanya peranan `pegawai_kenderaan` dan `pentadbir` boleh akses modul ini
- Status kenderaan akan dikemaskini secara automatik apabila tempahan diluluskan

---

### Sub-Tugas 5: Pengurusan Pemandu

**Status:** `[x] done`

**Intent:**
Membina modul berasingan untuk Pegawai Kenderaan dan Pentadbir mengurus senarai pemandu jabatan.

**Expected Outcomes:**
- Senarai pemandu boleh dilihat dan ditapis mengikut status
- Pemandu baru boleh didaftarkan dengan maklumat lesen
- Maklumat pemandu boleh dikemaskini
- Status pemandu (tersedia/sedang bertugas) dikemaskini apabila ditugaskan ke tempahan

**Todo List:**
1. Cipta `DriverController` dengan CRUD operations
2. Cipta API routes untuk pemandu (dilindungi oleh middleware peranan)
3. Cipta halaman Senarai Pemandu di React
4. Cipta borang Tambah/Kemaskini Pemandu di React (nama, no lesen, no telefon, status)
5. Papar status pemandu dan sejarah tugasan

**Relevant Context:**
- Kolum `status` pada `drivers`: tersedia, sedang_bertugas, tidak_aktif
- Pemandu dikaitkan dengan tempahan semasa Pegawai Kenderaan buat assignment

---

### Sub-Tugas 6: Modul Tempahan Kenderaan

**Status:** `[x] done`

**Intent:**
Membina modul teras sistem — borang tempahan, semakan konflik jadual, dan alur kelulusan berperingkat dari Pemohon hingga pengesahan akhir.

**Expected Outcomes:**
- Pemohon boleh hantar borang tempahan yang lengkap
- Sistem menyemak secara automatik sama ada kenderaan tersedia pada tarikh/masa yang dipilih
- Setiap perubahan status menghantar notifikasi kepada pihak yang berkaitan
- Penyelia boleh lihat semua tempahan bawahan dan luluskan/tolak dengan catatan
- Pegawai Kenderaan boleh assign kenderaan dan pemandu kepada tempahan yang diluluskan
- Pemohon boleh sahkan atau batalkan tempahan yang sudah diassign
- Pemohon boleh batalkan tempahan yang masih belum diproses

**Todo List:**
1. Cipta `BookingController` dengan methods: index, store, show, approve, reject, assign, confirm, cancel
2. Cipta logic semak konflik — pastikan kenderaan tiada tempahan lain pada tarikh/masa yang sama
3. Cipta API routes untuk tempahan dengan middleware peranan yang sesuai
4. Bina borang Tempahan Baru di React (semua medan: tarikh/masa, destinasi, tujuan, penumpang, jenis kenderaan, perlukan pemandu, anggaran km)
5. Cipta halaman Senarai Tempahan Saya (untuk Pemohon) dengan penapis status
6. Cipta halaman Kelulusan Penyelia — senarai tempahan menunggu kelulusan
7. Cipta halaman Assignment Pegawai Kenderaan — pilih kenderaan dan pemandu dari senarai tersedia
8. Tambah butang Sahkan/Batalkan untuk Pemohon selepas assignment dibuat
9. Trigger notifikasi in-app dan emel pada setiap perubahan status

**Relevant Context:**
- Alur status: menunggu_penyelia → menunggu_pegawai → menunggu_pengesahan → disahkan
- Semak konflik berdasarkan `vehicle_id`, `tarikh_mula`, `tarikh_tamat`
- `booking_approvals` merekod semua tindakan kelulusan untuk audit trail

---

### Sub-Tugas 7: Paparan Jadual & Kalendar Penggunaan Kenderaan

**Status:** `[x] done`

**Intent:**
Membina paparan visual jadual penggunaan kenderaan dalam bentuk kalendar interaktif dan senarai/jadual yang boleh ditapis, untuk semua pengguna melihat ketersediaan kenderaan.

**Expected Outcomes:**
- Paparan kalendar (harian/mingguan/bulanan) menunjukkan semua tempahan yang telah disahkan
- Pengguna boleh tapis mengikut kenderaan, jabatan, atau tarikh
- Senarai/jadual tempahan dengan maklumat lengkap boleh dilihat
- Paparan menunjukkan warna berbeza mengikut status tempahan
- Laporan boleh dieksport ke format PDF dan Excel

**Todo List:**
1. Cipta API endpoint untuk kembalikan data tempahan dalam format yang sesuai untuk FullCalendar
2. Pasang dan konfigurasi FullCalendar.js dalam React
3. Bina halaman Kalendar Penggunaan dengan FullCalendar (paparan bulan/minggu/hari)
4. Tambah penapis kenderaan di bahagian atas kalendar
5. Klik pada event kalendar papar popup dengan butiran tempahan
6. Bina halaman Jadual/Senarai (table view) dengan penapis tarikh, kenderaan, jabatan, status
7. Cipta API endpoint untuk eksport laporan menggunakan DOMPDF (PDF) dan Laravel Excel
8. Tambah butang Eksport PDF dan Eksport Excel pada halaman jadual

**Relevant Context:**
- FullCalendar menerima data dalam format `{title, start, end, color}`
- Hanya tempahan dengan status `disahkan` dipapar dalam kalendar awam
- Pegawai Kenderaan dan Pentadbir boleh lihat semua status dalam paparan mereka

---

### Sub-Tugas 8: Sistem Notifikasi

**Status:** `[x] done`

**Intent:**
Membina sistem notifikasi dua lapisan (dalam sistem dan emel) untuk memaklumkan pengguna tentang perubahan status tempahan mereka secara automatik.

**Expected Outcomes:**
- Notifikasi dalam sistem muncul di ikon loceng di navbar
- Bilangan notifikasi belum dibaca dipapar sebagai badge
- Pengguna boleh tandakan notifikasi sebagai dibaca
- Emel dihantar secara automatik kepada pihak berkaitan apabila status berubah
- Template emel yang kemas dengan maklumat tempahan

**Todo List:**
1. Cipta `NotificationController` untuk API ambil notifikasi dan tandakan sebagai dibaca
2. Gunakan Laravel Events dan Listeners untuk trigger notifikasi apabila status tempahan berubah
3. Cipta Mailable class untuk setiap jenis notifikasi emel (kelulusan, penugasan, pengesahan, penolakan)
4. Cipta template emel (Blade view) dengan maklumat tempahan yang berkaitan
5. Konfigurasi queue driver untuk hantar emel secara asynchronous
6. Bina komponen Navbar di React dengan ikon loceng dan badge bilangan notifikasi
7. Cipta dropdown panel notifikasi — klik loceng papar senarai notifikasi terbaru
8. Panggil API semak notifikasi baru setiap 30 saat (polling) atau gunakan Laravel Echo

**Relevant Context:**
- Jadual `notifications` menyimpan semua notifikasi untuk paparan dalam sistem
- Laravel Queue dengan driver `database` atau `redis` untuk hantar emel tanpa memperlahankan response
- Emel dihantar kepada: Penyelia (tempahan baru), Pegawai Kenderaan (tempahan diluluskan penyelia), Pemohon (setiap perubahan status)

---

### Sub-Tugas 9: Dashboard & Laporan

**Status:** `[x] done`

**Intent:**
Membina halaman dashboard utama untuk setiap peranan dengan ringkasan statistik, dan halaman laporan komprehensif untuk Pegawai Kenderaan dan Pentadbir.

**Expected Outcomes:**
- Setiap peranan melihat dashboard berbeza mengikut keperluan mereka
- Statistik penggunaan kenderaan (jumlah perjalanan, km, kenderaan paling banyak digunakan)
- Laporan boleh ditapis mengikut tempoh masa dan jabatan
- Graf/carta untuk visualisasi data

**Todo List:**
1. Cipta `DashboardController` dengan API untuk data statistik mengikut peranan
2. Pasang library carta di React (contoh: Recharts atau Chart.js)
3. Bina Dashboard Pemohon — tempahan saya (terkini), status semasa, tempahan akan datang
4. Bina Dashboard Penyelia — tempahan menunggu kelulusan, statistik jabatan
5. Bina Dashboard Pegawai Kenderaan — kenderaan tersedia/dalam perjalanan, tempahan hari ini yang perlu di-assign
6. Bina Dashboard Pentadbir — ringkasan keseluruhan, statistik bulanan, pengguna aktif
7. Bina halaman Laporan dengan penapis jabatan, kenderaan, tempoh masa
8. Tambah API endpoint untuk data laporan dan eksport

**Relevant Context:**
- Dashboard dipapar terus selepas log masuk berdasarkan peranan
- Data statistik dikira dari jadual `bookings` dengan query aggregation

---

### Sub-Tugas 10: Pengurusan Pengguna (Pentadbir)

**Status:** `[x] done`

**Intent:**
Membina modul untuk Pentadbir mengurus semua akaun pengguna dalam sistem, termasuk daftar pengguna baru, ubah peranan, dan nyahaktifkan akaun.

**Expected Outcomes:**
- Pentadbir boleh lihat senarai semua pengguna
- Pentadbir boleh daftarkan pengguna baru atau hantar jemputan daftar
- Peranan pengguna boleh diubah
- Akaun pengguna boleh dinyahaktifkan tanpa padam data

**Todo List:**
1. Cipta `UserController` (Pentadbir) dengan CRUD pengguna
2. Cipta API routes untuk pengurusan pengguna (hanya pentadbir)
3. Bina halaman Senarai Pengguna di React dengan penapis jabatan dan peranan
4. Bina borang Tambah/Kemaskini Pengguna (nama, emel, jabatan, peranan)
5. Tambah fungsi reset kata laluan oleh Pentadbir
6. Tambah toggle aktif/tidak aktif akaun pengguna

**Relevant Context:**
- Hanya peranan `pentadbir` boleh akses modul ini
- Pengguna tidak aktif tidak boleh log masuk tetapi rekod mereka kekal dalam sistem

---

## Susunan Pembangunan Yang Dicadangkan

1. Sub-Tugas 1 — Persediaan Projek (asas, mesti disiapkan dahulu)
2. Sub-Tugas 2 — Database Schema (diperlukan sebelum semua modul lain)
3. Sub-Tugas 3 — Autentikasi (diperlukan sebelum semua modul lain)
4. Sub-Tugas 4 — Pengurusan Kenderaan
5. Sub-Tugas 5 — Pengurusan Pemandu
6. Sub-Tugas 6 — Modul Tempahan (teras sistem)
7. Sub-Tugas 7 — Jadual & Kalendar
8. Sub-Tugas 8 — Notifikasi
9. Sub-Tugas 9 — Dashboard & Laporan
10. Sub-Tugas 10 — Pengurusan Pengguna
