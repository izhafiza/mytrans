<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'user_id',
        'vehicle_id',
        'driver_id',
        'tarikh_mula',
        'tarikh_tamat',
        'destinasi',
        'tujuan',
        'bilangan_penumpang',
        'jenis_kenderaan',
        'perlukan_pemandu',
        'anggaran_km',
        'status',
        'catatan_pemohon',
    ];

    protected $casts = [
        'tarikh_mula'       => 'datetime',
        'tarikh_tamat'      => 'datetime',
        'perlukan_pemandu'  => 'boolean',
        'anggaran_km'       => 'decimal:2',
        'bilangan_penumpang'=> 'integer',
    ];

    /**
     * Relasi: pengguna yang membuat tempahan ini.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi: kenderaan yang ditetapkan.
     */
    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * Relasi: pemandu yang ditetapkan.
     */
    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }

    /**
     * Relasi: rekod kelulusan/tindakan untuk tempahan ini.
     */
    public function approvals()
    {
        return $this->hasMany(BookingApproval::class);
    }

    /**
     * Relasi: notifikasi berkaitan tempahan ini.
     */
    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }
}
