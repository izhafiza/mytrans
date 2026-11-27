# Sistem Tempahan Kenderaan — Panduan Persediaan

## Prasyarat

Pasang perisian berikut sebelum memulakan:

- **PHP 8.1+** — [php.net/downloads](https://www.php.net/downloads)
- **Composer** — [getcomposer.org](https://getcomposer.org/download/)
- **Node.js 18+** — [nodejs.org](https://nodejs.org/)
- **MySQL 8.0+** — Sudah dipasang (MySQL Shell dijumpai dalam PATH)
- **Git** — [git-scm.com](https://git-scm.com/)

> **Nota:** PHP dan Composer tidak dijumpai dalam PATH semasa projek ini discaffold. Pasang kedua-dua terlebih dahulu.

---

## Persediaan Backend (Laravel)

```bash
cd backend

# 1. Pasang dependencies PHP
composer install

# 2. Jana application key
php artisan key:generate

# 3. Jalankan migration
php artisan migrate

# 4. (Pilihan) Jalankan seeder untuk data ujian — Sub-Tugas 2
# php artisan db:seed

# 5. Mulakan server development
php artisan serve
```

Backend akan berjalan di: **http://localhost:8000**

---

## Persediaan Frontend (React)

```bash
cd frontend

# 1. Pasang dependencies Node
npm install

# 2. Mulakan server development
npm run dev
```

Frontend akan berjalan di: **http://localhost:5173**

---

## Konfigurasi Database

Fail `backend/.env` telah dikonfigurasi dengan:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tempahan_kenderaan
DB_USERNAME=root
DB_PASSWORD=
```

**Cipta database MySQL:**

```sql
CREATE DATABASE tempahan_kenderaan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## Verifikasi Projek

### Backend
```
GET http://localhost:8000/api/health
→ { "status": "ok", "service": "Sistem Tempahan Kenderaan API" }
```

### Frontend
```
http://localhost:5173
→ Redirect ke /login
```

### CORS
Laravel dikonfigurasi untuk terima request dari `http://localhost:5173`.
Fail: `backend/config/cors.php`

### Sanctum
Token-based auth untuk API.
Fail: `backend/config/sanctum.php`

---

## Struktur Projek

```
workspace/
├── backend/                    # Laravel API
│   ├── app/
│   │   ├── Console/
│   │   │   └── Kernel.php
│   │   ├── Exceptions/
│   │   │   └── Handler.php
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Controller.php
│   │   │   │   └── Api/
│   │   │   │       └── AuthController.php
│   │   │   ├── Kernel.php          ← middleware 'role' didaftarkan
│   │   │   └── Middleware/
│   │   │       └── CheckRole.php   ← middleware RBAC
│   │   ├── Models/
│   │   │   └── User.php
│   │   └── Providers/
│   ├── bootstrap/
│   │   └── app.php
│   ├── config/
│   │   ├── app.php
│   │   ├── cors.php               ← CORS untuk localhost:5173
│   │   ├── database.php
│   │   └── sanctum.php            ← Sanctum config
│   ├── database/
│   │   └── seeders/
│   ├── public/
│   │   └── index.php
│   ├── routes/
│   │   ├── api.php                ← API routes
│   │   ├── console.php
│   │   └── web.php
│   ├── .env                       ← MySQL config (tempahan_kenderaan)
│   └── composer.json              ← sanctum, dompdf, excel
│
└── frontend/                   # React Vite + TypeScript
    ├── src/
    │   ├── components/
    │   │   ├── Layout.tsx
    │   │   └── ProtectedRoute.tsx
    │   ├── context/
    │   │   └── AuthContext.tsx    ← AuthProvider + useAuth hook
    │   ├── lib/
    │   │   └── axios.ts           ← Axios base URL + interceptors
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── DashboardPage.tsx
    │   │   ├── VehiclesPage.tsx
    │   │   ├── DriversPage.tsx
    │   │   ├── BookingsPage.tsx
    │   │   ├── CalendarPage.tsx
    │   │   ├── UsersPage.tsx
    │   │   └── NotFoundPage.tsx
    │   ├── types/
    │   │   └── index.ts           ← semua TypeScript interfaces
    │   ├── App.tsx                ← React Router setup
    │   ├── main.tsx
    │   └── index.css              ← Tailwind directives
    ├── index.html
    ├── package.json               ← react-router, axios, fullcalendar, recharts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── tsconfig.json
    └── vite.config.ts
```

---

## Sub-Tugas Seterusnya

| Sub-Tugas | Perkara | Status |
|-----------|---------|--------|
| **Sub-Tugas 1** | Persediaan Projek & Struktur Asas | ✅ Selesai |
| **Sub-Tugas 2** | Database Schema & Migrations | ⏳ Belum |
| **Sub-Tugas 3** | Autentikasi & Pengurusan Peranan | ⏳ Belum |
| Sub-Tugas 4–10 | Modul-modul sistem | ⏳ Belum |
