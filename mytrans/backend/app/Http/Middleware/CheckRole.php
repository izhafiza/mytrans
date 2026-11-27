<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Semak sama ada pengguna yang log masuk mempunyai peranan yang dibenarkan.
     *
     * Penggunaan dalam routes:
     *   ->middleware('role:pentadbir')
     *   ->middleware('role:pentadbir,pegawai_kenderaan')
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Tidak disahkan.'], 401);
        }

        if (! $user->role || ! in_array($user->role->name, $roles)) {
            return response()->json([
                'message' => 'Akses ditolak. Anda tidak mempunyai kebenaran untuk tindakan ini.',
            ], 403);
        }

        return $next($request);
    }
}
