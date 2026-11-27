<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Driver extends Model
{
    protected $fillable = [
        'nama',
        'no_lesen',
        'no_telefon',
        'status',
        'catatan',
    ];

    /**
     * Relasi: tempahan yang menggunakan pemandu ini.
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
