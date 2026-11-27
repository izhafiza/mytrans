<?php

namespace Database\Seeders;

use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class VehicleSeeder extends Seeder
{
    public function run(): void
    {
        $vehicles = [
            [
                'plat_nombor' => 'WXX 1234',
                'jenis'       => 'Kereta Sedan',
                'kapasiti'    => 4,
                'status'      => 'tersedia',
                'warna'       => 'Putih',
                'tahun'       => 2021,
                'catatan'     => null,
                'is_active'   => true,
            ],
            [
                'plat_nombor' => 'WXX 5678',
                'jenis'       => 'Van',
                'kapasiti'    => 11,
                'status'      => 'tersedia',
                'warna'       => 'Perak',
                'tahun'       => 2020,
                'catatan'     => null,
                'is_active'   => true,
            ],
            [
                'plat_nombor' => 'WXX 9012',
                'jenis'       => 'SUV',
                'kapasiti'    => 7,
                'status'      => 'tersedia',
                'warna'       => 'Hitam',
                'tahun'       => 2022,
                'catatan'     => null,
                'is_active'   => true,
            ],
            [
                'plat_nombor' => 'WXX 3456',
                'jenis'       => 'Lori Kecil',
                'kapasiti'    => 2,
                'status'      => 'penyelenggaraan',
                'warna'       => 'Biru',
                'tahun'       => 2019,
                'catatan'     => 'Sedang dalam servis berkala.',
                'is_active'   => true,
            ],
            [
                'plat_nombor' => 'WXX 7890',
                'jenis'       => 'MPV',
                'kapasiti'    => 8,
                'status'      => 'tersedia',
                'warna'       => 'Merah',
                'tahun'       => 2023,
                'catatan'     => null,
                'is_active'   => true,
            ],
        ];

        foreach ($vehicles as $vehicle) {
            Vehicle::firstOrCreate(['plat_nombor' => $vehicle['plat_nombor']], $vehicle);
        }
    }
}
