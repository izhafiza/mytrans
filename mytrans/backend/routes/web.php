<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return response()->json([
        'name' => 'Sistem Tempahan Kenderaan API',
        'version' => '1.0.0',
        'docs' => 'Gunakan /api/* untuk akses endpoint API',
    ]);
});
