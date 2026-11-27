<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Log masuk pengguna dan kembalikan token Sanctum.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::with('role')->where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Emel atau kata laluan tidak sah.'],
            ]);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Akaun anda telah dinyahaktifkan. Hubungi pentadbir.',
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'user'         => [
                'id'         => $user->id,
                'name'       => $user->name,
                'email'      => $user->email,
                'role'       => $user->role,
                'jabatan'    => $user->jabatan,
                'is_active'  => $user->is_active,
            ],
        ]);
    }

    /**
     * Log keluar — batalkan token semasa.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Berjaya log keluar.',
        ]);
    }

    /**
     * Kembalikan maklumat pengguna yang sedang log masuk.
     */
    public function me(Request $request)
    {
        $user = $request->user()->load('role');

        return response()->json([
            'id'        => $user->id,
            'name'      => $user->name,
            'email'     => $user->email,
            'role'      => $user->role,
            'jabatan'   => $user->jabatan,
            'is_active' => $user->is_active,
        ]);
    }
}
