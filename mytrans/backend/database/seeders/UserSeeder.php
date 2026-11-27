<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name'     => 'Ahmad Pemohon',
                'email'    => 'pemohon@example.com',
                'jabatan'  => 'Jabatan Teknologi Maklumat',
                'role'     => 'pemohon',
            ],
            [
                'name'     => 'Siti Penyelia',
                'email'    => 'penyelia@example.com',
                'jabatan'  => 'Jabatan Teknologi Maklumat',
                'role'     => 'penyelia',
            ],
            [
                'name'     => 'Hassan Pegawai',
                'email'    => 'pegawai@example.com',
                'jabatan'  => 'Unit Kenderaan',
                'role'     => 'pegawai_kenderaan',
            ],
            [
                'name'     => 'Noraini Pentadbir',
                'email'    => 'pentadbir@example.com',
                'jabatan'  => 'Pentadbiran Am',
                'role'     => 'pentadbir',
            ],
        ];

        foreach ($users as $data) {
            $role = Role::where('name', $data['role'])->first();

            User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name'      => $data['name'],
                    'password'  => Hash::make('password'),
                    'jabatan'   => $data['jabatan'],
                    'role_id'   => $role?->id,
                    'is_active' => true,
                ]
            );
        }
    }
}
