<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    protected $fillable = [
        'plat_nombor',
        'jenis',
        'kapasiti',
        'status',
        'warna',
        'tahun',
        'catatan',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'kapasiti'  => 'integer',
    ];

    /**
     * Relasi: tempahan yang menggunakan kenderaan ini.
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Relasi: rekod penyelenggaraan kenderaan ini.
     */
    public function maintenances()
    {
        return $this->hasMany(VehicleMaintenance::class);
    }
}
