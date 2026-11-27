<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'pemohon',           'display_name' => 'Pemohon'],
            ['name' => 'penyelia',          'display_name' => 'Penyelia Jabatan'],
            ['name' => 'pegawai_kenderaan', 'display_name' => 'Pegawai Kenderaan'],
            ['name' => 'pentadbir',         'display_name' => 'Pentadbir Sistem'],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role['name']], $role);
        }
    }
}
