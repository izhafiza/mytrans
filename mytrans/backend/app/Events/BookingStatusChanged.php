<?php

namespace App\Events;

use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class BookingStatusChanged
{
    use Dispatchable, SerializesModels;

    /**
     * @param  Booking   $booking    Rekod tempahan yang telah diubah statusnya
     * @param  string    $oldStatus  Status sebelum perubahan
     * @param  string    $newStatus  Status baharu selepas perubahan
     * @param  User      $actionBy   Pengguna yang melakukan tindakan
     */
    public function __construct(
        public readonly Booking $booking,
        public readonly string  $oldStatus,
        public readonly string  $newStatus,
        public readonly User    $actionBy,
    ) {}
}
