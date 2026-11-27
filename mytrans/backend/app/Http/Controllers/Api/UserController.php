<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Senarai semua pengguna dengan penapis.
     * Query params: ?jabatan=, ?role=, ?search= (nama/emel), ?is_active=
     * Eager load: role
     * Paginate 20
     */
    public function index(Request $request)
    {
        $query = User::with('role');

        if ($request->filled('jabatan')) {
            $query->where('jabatan', $request->jabatan);
        }

        if ($request->filled('role')) {
            $query->whereHas('role', fn ($q) => $q->where('name', $request->role));
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('is_active')) {
            $query->where('is_active', filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN));
        }

        $users = $query->orderBy('name')->paginate(20);

        return response()->json($users);
    }

    /**
     * Daftarkan pengguna baru.
     * Validate: nama, email unique, password min:8, jabatan, role_id (exists in roles)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|max:150|unique:users,email',
            'password' => 'required|string|min:8',
            'jabatan'  => 'required|string|max:100',
            'role_id'  => 'required|integer|exists:roles,id',
        ]);

        $user = User::create([
            'name'      => $validated['name'],
            'email'     => $validated['email'],
            'password'  => Hash::make($validated['password']),
            'jabatan'   => $validated['jabatan'],
            'role_id'   => $validated['role_id'],
            'is_active' => true,
        ]);

        return response()->json($user->load('role'), 201);
    }

    /**
     * Butiran pengguna dengan statistik tempahan.
     */
    public function show($id)
    {
        $user = User::with('role')->findOrFail($id);

        // Statistik tempahan
        $totalBookings  = $user->bookings()->count();
        $activeBookings = $user->bookings()
            ->whereIn('status', ['menunggu_penyelia', 'menunggu_pegawai', 'menunggu_pengesahan'])
            ->count();

        return response()->json([
            'user'            => $user,
            'total_bookings'  => $totalBookings,
            'active_bookings' => $activeBookings,
        ]);
    }

    /**
     * Kemaskini maklumat pengguna.
     * Boleh kemaskini: nama, email (unique ignore self), jabatan, role_id
     * Password: hanya kemaskini jika field password diisi
     */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name'     => 'sometimes|required|string|max:100',
            'email'    => [
                'sometimes', 'required', 'email', 'max:150',
                Rule::unique('users', 'email')->ignore($id),
            ],
            'jabatan'  => 'sometimes|required|string|max:100',
            'role_id'  => 'sometimes|required|integer|exists:roles,id',
            'password' => 'sometimes|nullable|string|min:8',
        ]);

        // Kemaskini password hanya jika diisi
        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        return response()->json($user->load('role'));
    }

    /**
     * Toggle is_active pengguna.
     * Jangan boleh nyahaktifkan diri sendiri.
     * Jika nyahaktifkan → revoke semua token Sanctum.
     */
    public function toggleActive($id)
    {
        $user = User::findOrFail($id);

        // Jangan nyahaktifkan diri sendiri
        if (auth()->id() === $user->id) {
            return response()->json(
                ['message' => 'Anda tidak boleh nyahaktifkan akaun anda sendiri.'],
                422
            );
        }

        $user->is_active = !$user->is_active;
        $user->save();

        // Jika nyahaktifkan, revoke semua token Sanctum
        if (!$user->is_active) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message'   => $user->is_active ? 'Akaun pengguna telah diaktifkan.' : 'Akaun pengguna telah dinyahaktifkan.',
            'is_active' => $user->is_active,
            'user'      => $user->load('role'),
        ]);
    }

    /**
     * Reset password pengguna kepada default (Password@123).
     */
    public function resetPassword($id)
    {
        $user = User::findOrFail($id);

        $user->password = Hash::make('Password@123');
        $user->save();

        return response()->json([
            'message' => 'Kata laluan pengguna telah direset kepada "Password@123". Sila maklumkan kepada pengguna untuk menukar kata laluan selepas log masuk.',
        ]);
    }
}
