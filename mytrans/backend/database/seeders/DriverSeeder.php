<?php

namespace Database\Seeders;

use App\Models\Driver;
use Illuminate\Database\Seeder;

class DriverSeeder extends Seeder
{
    public function run(): void
    {
        $drivers = [
            [
                'nama'       => 'Zulkifli bin Ramli',
                'no_lesen'   => 'D12345678',
                'no_telefon' => '0123456789',
                'status'     => 'tersedia',
                'catatan'    => null,
            ],
            [
                'nama'       => 'Mohd Fadzli bin Kassim',
                'no_lesen'   => 'D87654321',
                'no_telefon' => '0198765432',
                'status'     => 'tersedia',
                'catatan'    => null,
            ],
            [
                'nama'       => 'Roslan bin Hamid',
                'no_lesen'   => 'D11223344',
                'no_telefon' => '0167654321',
                'status'     => 'tidak_aktif',
                'catatan'    => 'Cuti sakit panjang.',
            ],
        ];

        foreach ($drivers as $driver) {
            Driver::firstOrCreate(['no_lesen' => $driver['no_lesen']], $driver);
        }
    }
}
