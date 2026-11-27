<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use App\Models\VehicleMaintenance;
use Illuminate\Http\Request;

class VehicleMaintenanceController extends Controller
{
    /**
     * Senarai rekod penyelenggaraan untuk kenderaan tertentu.
     */
    public function index($vehicleId)
    {
        $vehicle = Vehicle::findOrFail($vehicleId);

        $records = $vehicle->maintenances()
            ->orderBy('tarikh_mula', 'desc')
            ->get();

        return response()->json($records);
    }

    /**
     * Tambah rekod penyelenggaraan baru.
     * Kemaskini status kenderaan kepada 'penyelenggaraan' secara automatik.
     */
    public function store(Request $request, $vehicleId)
    {
        $vehicle = Vehicle::where('is_active', true)->findOrFail($vehicleId);

        $validated = $request->validate([
            'tarikh_mula'  => 'required|date',
            'tarikh_tamat' => 'nullable|date|after_or_equal:tarikh_mula',
            'penerangan'   => 'required|string|max:1000',
            'kos'          => 'nullable|numeric|min:0',
        ]);

        $validated['vehicle_id'] = $vehicleId;
        $validated['status']     = 'dalam_proses';

        $record = VehicleMaintenance::create($validated);

        // Kemaskini status kenderaan kepada 'penyelenggaraan'
        $vehicle->update(['status' => 'penyelenggaraan']);

        return response()->json($record, 201);
    }

    /**
     * Kemaskini rekod penyelenggaraan.
     * Jika status berubah kepada 'selesai', kemaskini status kenderaan kepada 'tersedia'.
     */
    public function update(Request $request, $id)
    {
        $record = VehicleMaintenance::findOrFail($id);

        $validated = $request->validate([
            'tarikh_mula'  => 'sometimes|required|date',
            'tarikh_tamat' => 'nullable|date|after_or_equal:tarikh_mula',
            'penerangan'   => 'sometimes|required|string|max:1000',
            'status'       => 'sometimes|required|string|in:dalam_proses,selesai',
            'kos'          => 'nullable|numeric|min:0',
        ]);

        $statusSebelum = $record->status;
        $record->update($validated);

        // Jika rekod baru ditandakan selesai, semak sama ada masih ada rekod aktif lain
        if (
            isset($validated['status']) &&
            $validated['status'] === 'selesai' &&
            $statusSebelum !== 'selesai'
        ) {
            $masihAda = VehicleMaintenance::where('vehicle_id', $record->vehicle_id)
                ->where('status', 'dalam_proses')
                ->where('id', '!=', $record->id)
                ->exists();

            if (! $masihAda) {
                // Tiada rekod penyelenggaraan aktif lain — kembalikan status kepada 'tersedia'
                $record->vehicle()->update(['status' => 'tersedia']);
            }
        }

        return response()->json($record->fresh());
    }
}
