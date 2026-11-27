<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Driver;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    // ─── index — Route Selector ───────────────────────────────────────────────

    /**
     * Panggil method dashboard yang sesuai berdasarkan peranan pengguna semasa.
     */
    public function index(Request $request)
    {
        return match ($request->user()->role->name) {
            'pemohon'           => $this->pemohon($request),
            'penyelia'          => $this->penyelia($request),
            'pegawai_kenderaan' => $this->pegawaiKenderaan($request),
            'pentadbir'         => $this->pentadbir($request),
            default             => response()->json(['message' => 'Peranan tidak dikenali.'], 403),
        };
    }

    // ─── pemohon ──────────────────────────────────────────────────────────────

    /**
     * Statistik dashboard untuk Pemohon.
     */
    private function pemohon(Request $request)
    {
        $userId = $request->user()->id;

        $statusAktif = ['menunggu_penyelia', 'menunggu_pegawai', 'menunggu_pengesahan'];

        $jumlahSemua = Booking::where('user_id', $userId)->count();

        $aktif = Booking::where('user_id', $userId)
            ->whereIn('status', $statusAktif)
            ->count();

        $bulanIni = Booking::where('user_id', $userId)
            ->whereYear('created_at', Carbon::now()->year)
            ->whereMonth('created_at', Carbon::now()->month)
            ->count();

        $terbaru = Booking::where('user_id', $userId)
            ->orderByDesc('created_at')
            ->limit(5)
            ->get(['id', 'destinasi', 'tarikh_mula', 'tarikh_tamat', 'status', 'jenis_kenderaan']);

        $akanDatang = Booking::where('user_id', $userId)
            ->where('status', 'disahkan')
            ->where('tarikh_mula', '>', Carbon::now())
            ->orderBy('tarikh_mula')
            ->get(['id', 'destinasi', 'tarikh_mula', 'tarikh_tamat', 'status', 'jenis_kenderaan']);

        return response()->json([
            'jumlah_semua'  => $jumlahSemua,
            'aktif'         => $aktif,
            'bulan_ini'     => $bulanIni,
            'terbaru'       => $terbaru,
            'akan_datang'   => $akanDatang,
        ]);
    }

    // ─── penyelia ─────────────────────────────────────────────────────────────

    /**
     * Statistik dashboard untuk Penyelia Jabatan.
     */
    private function penyelia(Request $request)
    {
        $startOfWeek = Carbon::now()->startOfWeek();
        $endOfWeek   = Carbon::now()->endOfWeek();

        $menunggu = Booking::where('status', 'menunggu_penyelia')->count();

        $diluluskanMingguIni = Booking::whereHas('approvals', function ($q) use ($startOfWeek, $endOfWeek) {
            $q->where('tindakan', 'luluskan')
              ->whereBetween('created_at', [$startOfWeek, $endOfWeek]);
        })->count();

        $ditolakMingguIni = Booking::whereHas('approvals', function ($q) use ($startOfWeek, $endOfWeek) {
            $q->where('tindakan', 'tolak')
              ->where('peranan_approver', 'penyelia')
              ->whereBetween('created_at', [$startOfWeek, $endOfWeek]);
        })->count();

        $senaraiMenunggu = Booking::with(['user:id,name,jabatan,email'])
            ->where('status', 'menunggu_penyelia')
            ->orderBy('created_at')
            ->limit(5)
            ->get(['id', 'user_id', 'destinasi', 'tujuan', 'tarikh_mula', 'tarikh_tamat', 'status', 'jenis_kenderaan', 'created_at']);

        return response()->json([
            'menunggu_kelulusan'    => $menunggu,
            'diluluskan_minggu_ini' => $diluluskanMingguIni,
            'ditolak_minggu_ini'    => $ditolakMingguIni,
            'senarai_menunggu'      => $senaraiMenunggu,
        ]);
    }

    // ─── pegawaiKenderaan ─────────────────────────────────────────────────────

    /**
     * Statistik dashboard untuk Pegawai Kenderaan.
     */
    private function pegawaiKenderaan(Request $request)
    {
        // Status fleet kenderaan
        $kenderaanTersedia      = Vehicle::where('is_active', true)->where('status', 'tersedia')->count();
        $kenderaanDalamPerjalanan = Vehicle::where('is_active', true)->where('status', 'dalam_perjalanan')->count();
        $kenderaanPenyelenggaraan = Vehicle::where('status', 'penyelenggaraan')->count();

        // Tempahan menunggu assignment
        $menungguAssignment = Booking::where('status', 'menunggu_pegawai')->count();

        // Status pemandu
        $pemaduTersedia     = Driver::where('status', 'tersedia')->count();
        $pemandiBertugas    = Driver::where('status', 'sedang_bertugas')->count();

        // Tempahan hari ini yang sudah disahkan
        $hariIni = Carbon::today();
        $senaraiHariIni = Booking::with(['user:id,name,jabatan', 'vehicle:id,plat_nombor,jenis', 'driver:id,nama,no_telefon'])
            ->where('status', 'disahkan')
            ->whereDate('tarikh_mula', $hariIni)
            ->orderBy('tarikh_mula')
            ->get(['id', 'user_id', 'vehicle_id', 'driver_id', 'destinasi', 'tarikh_mula', 'tarikh_tamat', 'status']);

        return response()->json([
            'kenderaan' => [
                'tersedia'          => $kenderaanTersedia,
                'dalam_perjalanan'  => $kenderaanDalamPerjalanan,
                'penyelenggaraan'   => $kenderaanPenyelenggaraan,
            ],
            'menunggu_assignment' => $menungguAssignment,
            'pemandu' => [
                'tersedia'       => $pemaduTersedia,
                'sedang_bertugas' => $pemandiBertugas,
            ],
            'perjalanan_hari_ini' => $senaraiHariIni,
        ]);
    }

    // ─── pentadbir ────────────────────────────────────────────────────────────

    /**
     * Statistik dashboard keseluruhan untuk Pentadbir Sistem.
     */
    private function pentadbir(Request $request)
    {
        $now = Carbon::now();

        // Jumlah pengguna aktif mengikut peranan
        $penggunaAktif = User::where('is_active', true)
            ->with('role:id,name,display_name')
            ->get()
            ->groupBy(fn ($u) => $u->role->name ?? 'unknown')
            ->map(fn ($grp) => $grp->count());

        // Jumlah tempahan
        $jumlahBulanIni = Booking::whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->count();

        $jumlahTahunIni = Booking::whereYear('created_at', $now->year)->count();

        // Status fleet kenderaan
        $fleet = [
            'tersedia'         => Vehicle::where('is_active', true)->where('status', 'tersedia')->count(),
            'dalam_perjalanan' => Vehicle::where('is_active', true)->where('status', 'dalam_perjalanan')->count(),
            'penyelenggaraan'  => Vehicle::where('status', 'penyelenggaraan')->count(),
        ];

        // Statistik bulanan 6 bulan lepas
        $statistikBulanan = [];
        for ($i = 5; $i >= 0; $i--) {
            $bulan = $now->copy()->subMonths($i);
            $statistikBulanan[] = [
                'bulan'  => $bulan->format('M Y'),
                'jumlah' => Booking::whereYear('created_at', $bulan->year)
                    ->whereMonth('created_at', $bulan->month)
                    ->count(),
            ];
        }

        // Top 5 kenderaan paling banyak digunakan bulan ini
        $topKenderaan = Booking::selectRaw('vehicle_id, COUNT(*) as jumlah_guna')
            ->whereNotNull('vehicle_id')
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->whereIn('status', ['disahkan', 'menunggu_pengesahan'])
            ->groupBy('vehicle_id')
            ->orderByDesc('jumlah_guna')
            ->limit(5)
            ->with('vehicle:id,plat_nombor,jenis')
            ->get()
            ->map(fn ($b) => [
                'kenderaan'   => $b->vehicle ? $b->vehicle->plat_nombor . ' (' . $b->vehicle->jenis . ')' : 'Tidak Diketahui',
                'jumlah_guna' => $b->jumlah_guna,
            ]);

        return response()->json([
            'pengguna_aktif'    => $penggunaAktif,
            'tempahan_bulan_ini' => $jumlahBulanIni,
            'tempahan_tahun_ini' => $jumlahTahunIni,
            'fleet'             => $fleet,
            'statistik_bulanan' => $statistikBulanan,
            'top_kenderaan'     => $topKenderaan,
        ]);
    }
}
