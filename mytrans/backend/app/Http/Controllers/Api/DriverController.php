<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Driver;
use Illuminate\Http\Request;

class DriverController extends Controller
{
    /**
     * Senarai semua pemandu (tidak termasuk yang tidak_aktif secara lalai).
     * Query param: ?status=tersedia|sedang_bertugas|tidak_aktif
     *              ?search=carian nama atau no_lesen
     */
    public function index(Request $request)
    {
        $query = Driver::query();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        } else {
            // Lalai: tunjuk semua kecuali tidak_aktif
            $query->where('status', '!=', 'tidak_aktif');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhere('no_lesen', 'like', "%{$search}%");
            });
        }

        $drivers = $query->orderBy('nama')->get();

        return response()->json($drivers);
    }

    /**
     * Tambah pemandu baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama'       => 'required|string|max:100',
            'no_lesen'   => 'required|string|max:20|unique:drivers,no_lesen',
            'no_telefon' => 'required|string|max:20',
            'status'     => 'required|string|in:tersedia,sedang_bertugas,tidak_aktif',
            'catatan'    => 'nullable|string|max:500',
        ]);

        $driver = Driver::create($validated);

        return response()->json($driver, 201);
    }

    /**
     * Butiran satu pemandu.
     */
    public function show($id)
    {
        $driver = Driver::findOrFail($id);

        return response()->json($driver);
    }

    /**
     * Kemaskini maklumat pemandu.
     */
    public function update(Request $request, $id)
    {
        $driver = Driver::findOrFail($id);

        $validated = $request->validate([
            'nama'       => 'sometimes|required|string|max:100',
            'no_lesen'   => 'sometimes|required|string|max:20|unique:drivers,no_lesen,' . $id,
            'no_telefon' => 'sometimes|required|string|max:20',
            'status'     => 'sometimes|required|string|in:tersedia,sedang_bertugas,tidak_aktif',
            'catatan'    => 'nullable|string|max:500',
        ]);

        $driver->update($validated);

        return response()->json($driver);
    }

    /**
     * Nyahaktifkan pemandu (soft delete — set status = tidak_aktif).
     * Pemandu yang sedang bertugas tidak boleh dinyahaktifkan.
     */
    public function destroy($id)
    {
        $driver = Driver::findOrFail($id);

        if ($driver->status === 'sedang_bertugas') {
            return response()->json(
                ['message' => 'Pemandu yang sedang bertugas tidak boleh dinyahaktifkan.'],
                422
            );
        }

        $driver->update(['status' => 'tidak_aktif']);

        return response()->json(['message' => 'Pemandu berjaya dinyahaktifkan.']);
    }

    /**
     * Pemandu dengan status tersedia sahaja — untuk dropdown assignment tempahan.
     */
    public function available()
    {
        $drivers = Driver::where('status', 'tersedia')
            ->orderBy('nama')
            ->get();

        return response()->json($drivers);
    }
}
