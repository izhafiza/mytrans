<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VehicleMaintenance extends Model
{
    protected $table = 'vehicle_maintenance';

    protected $fillable = [
        'vehicle_id',
        'tarikh_mula',
        'tarikh_tamat',
        'penerangan',
        'status',
        'kos',
    ];

    protected $casts = [
        'tarikh_mula'  => 'datetime',
        'tarikh_tamat' => 'datetime',
        'kos'          => 'decimal:2',
    ];

    /**
     * Relasi: kenderaan yang menjalani penyelenggaraan ini.
     */
    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }
}
