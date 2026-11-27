<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;

class RoleController extends Controller
{
    /**
     * Kembalikan semua peranan untuk dropdown.
     */
    public function index()
    {
        $roles = Role::orderBy('id')->get();

        return response()->json($roles);
    }
}
