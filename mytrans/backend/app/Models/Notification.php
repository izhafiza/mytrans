<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
        'user_id',
        'tajuk',
        'mesej',
        'dibaca',
        'booking_id',
    ];

    protected $casts = [
        'dibaca' => 'boolean',
    ];

    /**
     * Relasi: pengguna penerima notifikasi ini.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi: tempahan berkaitan (nullable).
     */
    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }
}
