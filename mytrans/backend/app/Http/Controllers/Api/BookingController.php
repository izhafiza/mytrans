<?php

namespace App\Http\Controllers\Api;

use App\Events\BookingStatusChanged;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingApproval;
use App\Models\Vehicle;
use App\Models\Driver;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    // ─── Semak Konflik Kenderaan ──────────────────────────────────────────────

    /**
     * Semak sama ada kenderaan mempunyai konflik tempahan pada tarikh yang diberikan.
     * Konflik berlaku jika ada tempahan lain dengan status 'disahkan' atau
     * 'menunggu_pengesahan' yang bertindan dengan tempoh yang diminta.
     *
     * @param  int         $vehicleId   ID kenderaan
     * @param  string      $start       Tarikh/masa mula (YYYY-MM-DD HH:mm:ss)
     * @param  string      $end         Tarikh/masa tamat (YYYY-MM-DD HH:mm:ss)
     * @param  int|null    $excludeId   ID tempahan yang dikecualikan (untuk kemaskini)
     * @return bool
     */
    private function hasVehicleConflict(int $vehicleId, string $start, string $end, ?int $excludeId = null): bool
    {
        return Booking::where('vehicle_id', $vehicleId)
            ->whereIn('status', ['disahkan', 'menunggu_pengesahan'])
            ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
            ->where(function ($q) use ($start, $end) {
                $q->where('tarikh_mula', '<', $end)
                  ->where('tarikh_tamat', '>', $start);
            })
            ->exists();
    }

    // ─── Simpan Rekod Audit Kelulusan ─────────────────────────────────────────

    /**
     * Simpan rekod tindakan dalam jadual booking_approvals.
     */
    private function recordApproval(Booking $booking, Request $request, string $tindakan, ?string $catatan = null): void
    {
        BookingApproval::create([
            'booking_id'       => $booking->id,
            'approver_id'      => $request->user()->id,
            'peranan_approver' => $request->user()->role->name,
            'tindakan'         => $tindakan,
            'catatan'          => $catatan,
        ]);
    }

    // ─── index ────────────────────────────────────────────────────────────────

    /**
     * Senarai tempahan mengikut peranan pengguna.
     *
     * Query params:
     *   ?status=  — tapis mengikut status
     *   ?from=    — tarikh mula (YYYY-MM-DD)
     *   ?to=      — tarikh tamat (YYYY-MM-DD)
     */
    public function index(Request $request)
    {
        $user  = $request->user();
        $role  = $user->role->name;
        $query = Booking::with(['user', 'vehicle', 'driver']);

        // Tapis berdasarkan peranan
        switch ($role) {
            case 'pemohon':
                $query->where('user_id', $user->id);
                break;
            case 'penyelia':
                $query->where('status', 'menunggu_penyelia');
                break;
            case 'pegawai_kenderaan':
                $query->where('status', 'menunggu_pegawai');
                break;
            case 'pentadbir':
                // Pentadbir lihat semua — tiada tapis peranan
                break;
        }

        // Tapis tambahan
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('from')) {
            $query->where('tarikh_mula', '>=', $request->from . ' 00:00:00');
        }

        if ($request->filled('to')) {
            $query->where('tarikh_tamat', '<=', $request->to . ' 23:59:59');
        }

        $bookings = $query->orderByDesc('created_at')->get();

        return response()->json($bookings);
    }

    // ─── store ────────────────────────────────────────────────────────────────

    /**
     * Buat tempahan baru (hanya pemohon).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'tarikh_mula'        => 'required|date|after:now',
            'tarikh_tamat'       => 'required|date|after:tarikh_mula',
            'destinasi'          => 'required|string|max:255',
            'tujuan'             => 'required|string|max:500',
            'bilangan_penumpang' => 'required|integer|min:1|max:100',
            'jenis_kenderaan'    => 'required|string|in:Kereta,Van,Bas,Lori,Motosikal',
            'perlukan_pemandu'   => 'required|boolean',
            'anggaran_km'        => 'nullable|numeric|min:0',
            'catatan_pemohon'    => 'nullable|string|max:1000',
        ]);

        $booking = Booking::create([
            ...$validated,
            'user_id' => $request->user()->id,
            'status'  => 'menunggu_penyelia',
        ]);

        // Rekod audit — pemohon hantar
        $this->recordApproval($booking, $request, 'hantar');

        // Dispatch event notifikasi
        BookingStatusChanged::dispatch($booking, '', 'menunggu_penyelia', $request->user());

        return response()->json($booking->load(['user', 'approvals.approver']), 201);
    }

    // ─── show ─────────────────────────────────────────────────────────────────

    /**
     * Butiran satu tempahan dengan semua relationships.
     */
    public function show($id)
    {
        $booking = Booking::with([
            'user',
            'vehicle',
            'driver',
            'approvals.approver',
        ])->findOrFail($id);

        return response()->json($booking);
    }

    // ─── approve ──────────────────────────────────────────────────────────────

    /**
     * Penyelia atau Pentadbir luluskan tempahan.
     * Status: menunggu_penyelia → menunggu_pegawai
     */
    public function approve($id, Request $request)
    {
        $booking = Booking::findOrFail($id);

        if ($booking->status !== 'menunggu_penyelia') {
            return response()->json([
                'message' => 'Tempahan ini tidak dalam status menunggu kelulusan penyelia.',
            ], 422);
        }

        $catatan = $request->input('catatan');

        $oldStatus = $booking->status;
        $booking->update(['status' => 'menunggu_pegawai']);
        $this->recordApproval($booking, $request, 'luluskan', $catatan);

        BookingStatusChanged::dispatch($booking, $oldStatus, 'menunggu_pegawai', $request->user());

        return response()->json($booking->load(['user', 'vehicle', 'driver', 'approvals.approver']));
    }

    // ─── reject ───────────────────────────────────────────────────────────────

    /**
     * Penyelia atau Pegawai Kenderaan atau Pentadbir tolak tempahan.
     * Status: apa-apa → ditolak (kecuali sudah ditolak/dibatalkan/disahkan)
     */
    public function reject($id, Request $request)
    {
        $booking = Booking::findOrFail($id);

        $request->validate([
            'catatan' => 'required|string|max:1000',
        ]);

        $statusTidakBolehTolak = ['disahkan', 'ditolak', 'dibatalkan'];
        if (in_array($booking->status, $statusTidakBolehTolak)) {
            return response()->json([
                'message' => 'Tempahan ini tidak boleh ditolak pada status semasa (' . $booking->status . ').',
            ], 422);
        }

        $oldStatus = $booking->status;
        $booking->update(['status' => 'ditolak']);
        $this->recordApproval($booking, $request, 'tolak', $request->catatan);

        BookingStatusChanged::dispatch($booking, $oldStatus, 'ditolak', $request->user());

        return response()->json($booking->load(['user', 'vehicle', 'driver', 'approvals.approver']));
    }

    // ─── assign ───────────────────────────────────────────────────────────────

    /**
     * Pegawai Kenderaan atau Pentadbir assign kenderaan dan pemandu.
     * Status: menunggu_pegawai → menunggu_pengesahan
     */
    public function assign($id, Request $request)
    {
        $booking = Booking::findOrFail($id);

        if ($booking->status !== 'menunggu_pegawai') {
            return response()->json([
                'message' => 'Tempahan ini tidak dalam status menunggu penugasan kenderaan.',
            ], 422);
        }

        $validated = $request->validate([
            'vehicle_id' => 'required|integer|exists:vehicles,id',
            'driver_id'  => 'nullable|integer|exists:drivers,id',
        ]);

        // Semak kenderaan aktif dan tersedia
        $vehicle = Vehicle::findOrFail($validated['vehicle_id']);

        if (! $vehicle->is_active) {
            return response()->json(['message' => 'Kenderaan yang dipilih tidak aktif.'], 422);
        }

        if ($vehicle->status === 'penyelenggaraan') {
            return response()->json(['message' => 'Kenderaan yang dipilih sedang dalam penyelenggaraan.'], 422);
        }

        // Semak konflik jadual kenderaan
        if ($this->hasVehicleConflict(
            $vehicle->id,
            $booking->tarikh_mula->format('Y-m-d H:i:s'),
            $booking->tarikh_tamat->format('Y-m-d H:i:s'),
            $booking->id
        )) {
            return response()->json([
                'message' => 'Kenderaan ini telah ditempah pada tarikh/masa yang bertindan. Sila pilih kenderaan lain.',
            ], 422);
        }

        // Semak pemandu (jika ada)
        if (! empty($validated['driver_id'])) {
            $driver = Driver::findOrFail($validated['driver_id']);
            if ($driver->status !== 'tersedia') {
                return response()->json([
                    'message' => 'Pemandu yang dipilih tidak tersedia pada masa ini.',
                ], 422);
            }
        }

        $oldStatus = $booking->status;
        $booking->update([
            'vehicle_id' => $validated['vehicle_id'],
            'driver_id'  => $validated['driver_id'] ?? null,
            'status'     => 'menunggu_pengesahan',
        ]);

        $this->recordApproval($booking, $request, 'assign', $request->input('catatan'));

        BookingStatusChanged::dispatch($booking, $oldStatus, 'menunggu_pengesahan', $request->user());

        return response()->json($booking->load(['user', 'vehicle', 'driver', 'approvals.approver']));
    }

    // ─── confirm ──────────────────────────────────────────────────────────────

    /**
     * Pemohon sahkan tempahan selepas kenderaan dan pemandu diassign.
     * Status: menunggu_pengesahan → disahkan
     */
    public function confirm($id, Request $request)
    {
        $booking = Booking::with('driver')->findOrFail($id);
        $user    = $request->user();

        // Hanya pemohon asal atau pentadbir boleh sahkan
        if ($booking->user_id !== $user->id && $user->role->name !== 'pentadbir') {
            return response()->json(['message' => 'Anda tidak dibenarkan mengesahkan tempahan ini.'], 403);
        }

        if ($booking->status !== 'menunggu_pengesahan') {
            return response()->json([
                'message' => 'Tempahan ini tidak dalam status menunggu pengesahan.',
            ], 422);
        }

        $oldStatus = $booking->status;
        $booking->update(['status' => 'disahkan']);

        // Kemaskini status kenderaan → dalam_perjalanan
        if ($booking->vehicle_id) {
            Vehicle::where('id', $booking->vehicle_id)->update(['status' => 'dalam_perjalanan']);
        }

        // Kemaskini status pemandu → sedang_bertugas (jika ada)
        if ($booking->driver_id) {
            Driver::where('id', $booking->driver_id)->update(['status' => 'sedang_bertugas']);
        }

        $this->recordApproval($booking, $request, 'sahkan', $request->input('catatan'));

        BookingStatusChanged::dispatch($booking, $oldStatus, 'disahkan', $request->user());

        return response()->json($booking->load(['user', 'vehicle', 'driver', 'approvals.approver']));
    }

    // ─── cancel ───────────────────────────────────────────────────────────────

    /**
     * Pemohon atau Pentadbir batalkan tempahan.
     * Tidak boleh batalkan tempahan yang sudah ditolak atau dibatalkan.
     * Jika batalkan selepas disahkan → kembalikan status kenderaan → tersedia dan pemandu → tersedia.
     */
    public function cancel($id, Request $request)
    {
        $booking = Booking::with('driver')->findOrFail($id);
        $user    = $request->user();

        // Hanya pemohon asal atau pentadbir
        if ($booking->user_id !== $user->id && $user->role->name !== 'pentadbir') {
            return response()->json(['message' => 'Anda tidak dibenarkan membatalkan tempahan ini.'], 403);
        }

        $statusTidakBolehBatal = ['ditolak', 'dibatalkan'];
        if (in_array($booking->status, $statusTidakBolehBatal)) {
            return response()->json([
                'message' => 'Tempahan ini tidak boleh dibatalkan pada status semasa (' . $booking->status . ').',
            ], 422);
        }

        // Jika sudah disahkan — kembalikan status kenderaan dan pemandu
        if ($booking->status === 'disahkan') {
            if ($booking->vehicle_id) {
                Vehicle::where('id', $booking->vehicle_id)->update(['status' => 'tersedia']);
            }
            if ($booking->driver_id) {
                Driver::where('id', $booking->driver_id)->update(['status' => 'tersedia']);
            }
        }

        $oldStatus = $booking->status;
        $booking->update(['status' => 'dibatalkan']);
        $this->recordApproval($booking, $request, 'batalkan', $request->input('catatan'));

        BookingStatusChanged::dispatch($booking, $oldStatus, 'dibatalkan', $request->user());

        return response()->json($booking->load(['user', 'vehicle', 'driver', 'approvals.approver']));
    }
}
