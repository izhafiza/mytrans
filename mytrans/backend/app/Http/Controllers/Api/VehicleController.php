<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    /**
     * Senarai semua kenderaan aktif.
     * Query param: ?status=tersedia|dalam_perjalanan|penyelenggaraan
     */
    public function index(Request $request)
    {
        $query = Vehicle::where('is_active', true);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('plat_nombor', 'like', "%{$search}%")
                  ->orWhere('jenis', 'like', "%{$search}%");
            });
        }

        $vehicles = $query->orderBy('plat_nombor')->get();

        return response()->json($vehicles);
    }

    /**
     * Tambah kenderaan baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'plat_nombor' => 'required|string|max:20|unique:vehicles,plat_nombor',
            'jenis'       => 'required|string|in:Kereta,Van,Bas,Lori,Motosikal',
            'kapasiti'    => 'required|integer|min:1|max:100',
            'status'      => 'required|string|in:tersedia,dalam_perjalanan,penyelenggaraan',
            'warna'       => 'nullable|string|max:50',
            'tahun'       => 'nullable|integer|min:1990|max:' . (date('Y') + 1),
            'catatan'     => 'nullable|string|max:500',
        ]);

        $validated['is_active'] = true;
        $validated['plat_nombor'] = strtoupper($validated['plat_nombor']);

        $vehicle = Vehicle::create($validated);

        return response()->json($vehicle, 201);
    }

    /**
     * Butiran satu kenderaan.
     */
    public function show($id)
    {
        $vehicle = Vehicle::where('is_active', true)->findOrFail($id);

        return response()->json($vehicle);
    }

    /**
     * Kemaskini maklumat kenderaan.
     */
    public function update(Request $request, $id)
    {
        $vehicle = Vehicle::where('is_active', true)->findOrFail($id);

        $validated = $request->validate([
            'plat_nombor' => 'sometimes|required|string|max:20|unique:vehicles,plat_nombor,' . $id,
            'jenis'       => 'sometimes|required|string|in:Kereta,Van,Bas,Lori,Motosikal',
            'kapasiti'    => 'sometimes|required|integer|min:1|max:100',
            'status'      => 'sometimes|required|string|in:tersedia,dalam_perjalanan,penyelenggaraan',
            'warna'       => 'nullable|string|max:50',
            'tahun'       => 'nullable|integer|min:1990|max:' . (date('Y') + 1),
            'catatan'     => 'nullable|string|max:500',
        ]);

        if (isset($validated['plat_nombor'])) {
            $validated['plat_nombor'] = strtoupper($validated['plat_nombor']);
        }

        $vehicle->update($validated);

        return response()->json($vehicle);
    }

    /**
     * Nyahaktifkan kenderaan (soft delete — set is_active = false).
     */
    public function destroy($id)
    {
        $vehicle = Vehicle::where('is_active', true)->findOrFail($id);

        $vehicle->update(['is_active' => false]);

        return response()->json(['message' => 'Kenderaan berjaya dinyahaktifkan.']);
    }

    /**
     * Kenderaan tersedia untuk tarikh/masa tertentu.
     * Query params: tarikh_mula (required), tarikh_tamat (required)
     * Semak konflik dengan tempahan yang sudah disahkan atau menunggu kelulusan.
     */
    public function available(Request $request)
    {
        $request->validate([
            'tarikh_mula'  => 'required|date',
            'tarikh_tamat' => 'required|date|after:tarikh_mula',
        ]);

        $tarikhMula  = $request->tarikh_mula;
        $tarikhTamat = $request->tarikh_tamat;

        // Ambil kenderaan yang aktif, berstatus 'tersedia', dan tiada konflik tempahan
        $vehicles = Vehicle::where('is_active', true)
            ->where('status', 'tersedia')
            ->whereDoesntHave('bookings', function ($q) use ($tarikhMula, $tarikhTamat) {
                // Konflik: tempahan yang bertindih dengan tempoh yang diminta
                // Status yang dikira sebagai konflik: selain ditolak/dibatalkan
                $q->whereNotIn('status', ['ditolak', 'dibatalkan'])
                  ->where(function ($inner) use ($tarikhMula, $tarikhTamat) {
                      $inner->where('tarikh_mula', '<', $tarikhTamat)
                            ->where('tarikh_tamat', '>', $tarikhMula);
                  });
            })
            ->orderBy('jenis')
            ->orderBy('plat_nombor')
            ->get();

        return response()->json($vehicles);
    }
}
