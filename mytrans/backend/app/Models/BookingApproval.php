<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BookingApproval extends Model
{
    protected $fillable = [
        'booking_id',
        'approver_id',
        'peranan_approver',
        'tindakan',
        'catatan',
    ];

    /**
     * Relasi: tempahan yang berkaitan.
     */
    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * Relasi: pengguna yang membuat tindakan ini.
     */
    public function approver()
    {
        return $this->belongsTo(User::class, 'approver_id');
    }
}
