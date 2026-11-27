<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Vehicle;
use App\Exports\ScheduleExport;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    // ─── Peta warna mengikut status ──────────────────────────────────────────

    private const STATUS_COLORS = [
        'disahkan'            => '#16a34a',
        'menunggu_pengesahan' => '#ca8a04',
        'menunggu_pegawai'    => '#2563eb',
        'menunggu_penyelia'   => '#9333ea',
        'ditolak'             => '#dc2626',
        'dibatalkan'          => '#6b7280',
    ];

    // ─── Bina query asas dengan penapis yang dikongsi ─────────────────────────

    /**
     * Bina Eloquent query dengan penapis tarikh, kenderaan, jabatan dan carian.
     */
    private function buildQuery(Request $request, $baseQuery = null)
    {
        $query = $baseQuery ?? Booking::with(['user', 'vehicle', 'driver']);

        if ($request->filled('from')) {
            $query->where('tarikh_mula', '>=', $request->from . ' 00:00:00');
        }

        if ($request->filled('to')) {
            $query->where('tarikh_tamat', '<=', $request->to . ' 23:59:59');
        }

        if ($request->filled('vehicle_id')) {
            $query->where('vehicle_id', $request->vehicle_id);
        }

        if ($request->filled('jabatan')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('jabatan', $request->jabatan);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('destinasi', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        return $query;
    }

    // ─── calendar ─────────────────────────────────────────────────────────────

    /**
     * Kembalikan data tempahan dalam format FullCalendar.
     *
     * Query params: ?from=, ?to=, ?vehicle_id=
     *
     * Pemohon       — lihat tempahan sendiri dengan semua status
     * Penyelia /
     * Pegawai /
     * Pentadbir     — lihat semua tempahan disahkan + menunggu_pengesahan
     */
    public function calendar(Request $request)
    {
        $user  = $request->user();
        $role  = $user->role->name;
        $query = Booking::with(['user', 'vehicle', 'driver']);

        if ($role === 'pemohon') {
            $query->where('user_id', $user->id);
        } else {
            $query->whereIn('status', ['disahkan', 'menunggu_pengesahan']);
        }

        if ($request->filled('from')) {
            $query->where('tarikh_tamat', '>=', $request->from . ' 00:00:00');
        }

        if ($request->filled('to')) {
            $query->where('tarikh_mula', '<=', $request->to . ' 23:59:59');
        }

        if ($request->filled('vehicle_id')) {
            $query->where('vehicle_id', $request->vehicle_id);
        }

        $bookings = $query->orderBy('tarikh_mula')->get();

        $events = $bookings->map(function (Booking $b) {
            $kenderaan = $b->vehicle
                ? "{$b->vehicle->plat_nombor} ({$b->vehicle->jenis})"
                : '-';
            $pemandu = $b->driver ? $b->driver->nama : '-';

            return [
                'id'    => $b->id,
                'title' => $b->destinasi . ($b->vehicle ? " — {$b->vehicle->plat_nombor}" : ''),
                'start' => $b->tarikh_mula->toIso8601String(),
                'end'   => $b->tarikh_tamat->toIso8601String(),
                'color' => self::STATUS_COLORS[$b->status] ?? '#6b7280',
                'extendedProps' => [
                    'booking_id' => $b->id,
                    'status'     => $b->status,
                    'destinasi'  => $b->destinasi,
                    'pemohon'    => $b->user ? $b->user->name : '-',
                    'kenderaan'  => $kenderaan,
                    'pemandu'    => $pemandu,
                ],
            ];
        });

        return response()->json($events);
    }

    // ─── list ─────────────────────────────────────────────────────────────────

    /**
     * Senarai tempahan untuk jadual/table view dengan pagination.
     *
     * Query params: ?status=, ?from=, ?to=, ?vehicle_id=, ?jabatan=, ?search=
     */
    public function list(Request $request)
    {
        $query = $this->buildQuery($request);
        $query->orderByDesc('tarikh_mula');

        $bookings = $query->paginate(20);

        return response()->json($bookings);
    }

    // ─── exportPdf ────────────────────────────────────────────────────────────

    /**
     * Eksport senarai tempahan ke PDF menggunakan DOMPDF.
     * Menerima parameter penapis yang sama dengan list().
     */
    public function exportPdf(Request $request)
    {
        $query    = $this->buildQuery($request);
        $bookings = $query->orderBy('tarikh_mula')->get();

        $pdf = Pdf::loadView('exports.schedule-pdf', [
            'bookings'    => $bookings,
            'tarikh_cetak' => now()->format('d/m/Y H:i'),
            'penapis'      => [
                'from'       => $request->from ?? null,
                'to'         => $request->to ?? null,
                'vehicle_id' => $request->vehicle_id ?? null,
                'status'     => $request->status ?? null,
                'jabatan'    => $request->jabatan ?? null,
            ],
        ]);

        $pdf->setPaper('a4', 'landscape');

        return $pdf->download('jadual-tempahan-' . now()->format('Ymd-His') . '.pdf');
    }

    // ─── exportExcel ──────────────────────────────────────────────────────────

    /**
     * Eksport senarai tempahan ke Excel (.xlsx) menggunakan Laravel Excel.
     * Menerima parameter penapis yang sama dengan list().
     */
    public function exportExcel(Request $request)
    {
        $query    = $this->buildQuery($request);
        $bookings = $query->orderBy('tarikh_mula')->get();

        $filename = 'jadual-tempahan-' . now()->format('Ymd-His') . '.xlsx';

        return Excel::download(new ScheduleExport($bookings), $filename);
    }
}
