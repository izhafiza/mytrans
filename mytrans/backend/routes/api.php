<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Routes untuk API Sistem Tempahan Kenderaan.
| Semua routes di sini diprefix dengan /api secara automatik.
|
*/

// Health check — public
Route::get('/health', function () {
    return response()->json(['status' => 'ok', 'service' => 'Sistem Tempahan Kenderaan API']);
});

// Auth routes — public
Route::prefix('auth')->group(function () {
    Route::post('/login', [\App\Http\Controllers\Api\AuthController::class, 'login']);
});

// Protected routes — perlukan token Sanctum
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [\App\Http\Controllers\Api\AuthController::class, 'logout']);
        Route::get('/me', [\App\Http\Controllers\Api\AuthController::class, 'me']);
    });

    // ─── Kenderaan — Sub-Tugas 4 ──────────────────────────────────────────────

    // Semua peranan boleh lihat senarai dan butiran kenderaan
    Route::get('/vehicles/available', [\App\Http\Controllers\Api\VehicleController::class, 'available']);
    Route::get('/vehicles', [\App\Http\Controllers\Api\VehicleController::class, 'index']);
    Route::get('/vehicles/{id}', [\App\Http\Controllers\Api\VehicleController::class, 'show']);

    // Hanya pegawai_kenderaan dan pentadbir boleh buat CRUD
    Route::middleware('role:pegawai_kenderaan,pentadbir')->group(function () {
        Route::post('/vehicles', [\App\Http\Controllers\Api\VehicleController::class, 'store']);
        Route::put('/vehicles/{id}', [\App\Http\Controllers\Api\VehicleController::class, 'update']);
        Route::delete('/vehicles/{id}', [\App\Http\Controllers\Api\VehicleController::class, 'destroy']);

        // Rekod penyelenggaraan kenderaan
        Route::get('/vehicles/{vehicleId}/maintenance', [\App\Http\Controllers\Api\VehicleMaintenanceController::class, 'index']);
        Route::post('/vehicles/{vehicleId}/maintenance', [\App\Http\Controllers\Api\VehicleMaintenanceController::class, 'store']);
        Route::put('/maintenance/{id}', [\App\Http\Controllers\Api\VehicleMaintenanceController::class, 'update']);
    });

    // ─── Pemandu — Sub-Tugas 5 ────────────────────────────────────────────────

    // Semua peranan boleh lihat senarai pemandu tersedia dan butiran
    Route::get('/drivers/available', [\App\Http\Controllers\Api\DriverController::class, 'available']);
    Route::get('/drivers', [\App\Http\Controllers\Api\DriverController::class, 'index']);
    Route::get('/drivers/{id}', [\App\Http\Controllers\Api\DriverController::class, 'show']);

    // Hanya pegawai_kenderaan dan pentadbir boleh buat CRUD pemandu
    Route::middleware('role:pegawai_kenderaan,pentadbir')->group(function () {
        Route::post('/drivers', [\App\Http\Controllers\Api\DriverController::class, 'store']);
        Route::put('/drivers/{id}', [\App\Http\Controllers\Api\DriverController::class, 'update']);
        Route::delete('/drivers/{id}', [\App\Http\Controllers\Api\DriverController::class, 'destroy']);
    });

    // ─── Tempahan — Sub-Tugas 6 ───────────────────────────────────────────────

    // Semua pengguna yang log masuk boleh lihat senarai dan butiran tempahan
    Route::get('/bookings', [\App\Http\Controllers\Api\BookingController::class, 'index']);
    Route::get('/bookings/{id}', [\App\Http\Controllers\Api\BookingController::class, 'show']);

    // Hanya pemohon boleh buat tempahan baru
    Route::middleware('role:pemohon')->group(function () {
        Route::post('/bookings', [\App\Http\Controllers\Api\BookingController::class, 'store']);
    });

    // Penyelia dan Pentadbir boleh luluskan
    Route::middleware('role:penyelia,pentadbir')->group(function () {
        Route::post('/bookings/{id}/approve', [\App\Http\Controllers\Api\BookingController::class, 'approve']);
    });

    // Penyelia, Pegawai Kenderaan dan Pentadbir boleh tolak
    Route::middleware('role:penyelia,pegawai_kenderaan,pentadbir')->group(function () {
        Route::post('/bookings/{id}/reject', [\App\Http\Controllers\Api\BookingController::class, 'reject']);
    });

    // Pegawai Kenderaan dan Pentadbir boleh assign kenderaan & pemandu
    Route::middleware('role:pegawai_kenderaan,pentadbir')->group(function () {
        Route::post('/bookings/{id}/assign', [\App\Http\Controllers\Api\BookingController::class, 'assign']);
    });

    // Sahkan dan batalkan — semua pengguna (owner check dalam controller)
    Route::post('/bookings/{id}/confirm', [\App\Http\Controllers\Api\BookingController::class, 'confirm']);
    Route::post('/bookings/{id}/cancel', [\App\Http\Controllers\Api\BookingController::class, 'cancel']);

    // ─── Jadual & Kalendar — Sub-Tugas 7 ─────────────────────────────────────

    // Semua pengguna log masuk boleh lihat kalendar, senarai, dan eksport
    Route::prefix('schedule')->group(function () {
        Route::get('/calendar', [\App\Http\Controllers\Api\ScheduleController::class, 'calendar']);
        Route::get('/list',     [\App\Http\Controllers\Api\ScheduleController::class, 'list']);
        Route::get('/export/pdf',   [\App\Http\Controllers\Api\ScheduleController::class, 'exportPdf']);
        Route::get('/export/excel', [\App\Http\Controllers\Api\ScheduleController::class, 'exportExcel']);
    });

    // ─── Notifikasi — Sub-Tugas 8 ─────────────────────────────────────────────
    Route::prefix('notifications')->group(function () {
        Route::get('/',          [\App\Http\Controllers\Api\NotificationController::class, 'index']);
        Route::get('/unread',    [\App\Http\Controllers\Api\NotificationController::class, 'unread']);
        Route::patch('/read-all',[\App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
        Route::patch('/{id}/read',[\App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    });

    // ─── Dashboard — Sub-Tugas 9 ──────────────────────────────────────────────
    Route::get('/dashboard', [\App\Http\Controllers\Api\DashboardController::class, 'index']);

    // ─── Peranan — Sub-Tugas 10 (dropdown untuk semua pengguna log masuk) ──────
    Route::get('/roles', [\App\Http\Controllers\Api\RoleController::class, 'index']);

    // ─── Pengurusan Pengguna — Sub-Tugas 10 (pentadbir sahaja) ───────────────
    Route::middleware('role:pentadbir')->group(function () {
        Route::get('/users',                          [\App\Http\Controllers\Api\UserController::class, 'index']);
        Route::post('/users',                         [\App\Http\Controllers\Api\UserController::class, 'store']);
        Route::get('/users/{id}',                     [\App\Http\Controllers\Api\UserController::class, 'show']);
        Route::put('/users/{id}',                     [\App\Http\Controllers\Api\UserController::class, 'update']);
        Route::patch('/users/{id}/toggle-active',     [\App\Http\Controllers\Api\UserController::class, 'toggleActive']);
        Route::patch('/users/{id}/reset-password',    [\App\Http\Controllers\Api\UserController::class, 'resetPassword']);
    });

});
