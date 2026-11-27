<?php

namespace App\Listeners;

use App\Events\BookingStatusChanged;
use App\Mail\BookingStatusMail;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Mail;

class SendBookingNotification implements ShouldQueue
{
    /**
     * Handle event BookingStatusChanged.
     * Cipta notifikasi dalam jadual `notifications` dan hantar emel kepada penerima berkaitan.
     */
    public function handle(BookingStatusChanged $event): void
    {
        $booking   = $event->booking->load(['user', 'vehicle']);
        $newStatus = $event->newStatus;

        // ─── Tentukan penerima berdasarkan status baharu ───────────────────────

        $recipients = match ($newStatus) {
            // Penyelia perlu luluskan → notifikasi kepada semua penyelia
            'menunggu_penyelia' => User::whereHas('role', fn ($q) => $q->where('name', 'penyelia'))
                ->where('is_active', true)
                ->get(),

            // Pegawai kenderaan perlu assign → notifikasi kepada semua pegawai_kenderaan
            'menunggu_pegawai' => User::whereHas('role', fn ($q) => $q->where('name', 'pegawai_kenderaan'))
                ->where('is_active', true)
                ->get(),

            // Pemohon perlu sahkan / ditolak / dibatalkan → notifikasi kepada pemohon sahaja
            'menunggu_pengesahan',
            'disahkan',
            'ditolak' => collect([$booking->user]),

            // Dibatalkan → notifikasi kepada semua yang terlibat (pemohon + penyelia + pegawai)
            'dibatalkan' => User::where('is_active', true)
                ->whereHas('role', fn ($q) => $q->whereIn('name', ['penyelia', 'pegawai_kenderaan']))
                ->get()
                ->merge(collect([$booking->user]))
                ->unique('id'),

            default => collect(),
        };

        // ─── Bina tajuk dan mesej notifikasi ──────────────────────────────────

        [$tajuk, $mesej] = $this->buildNotificationContent($newStatus, $booking);

        // ─── Cipta notifikasi dan hantar emel untuk setiap penerima ──────────

        foreach ($recipients as $recipient) {
            // Elakkan notifikasi kepada diri sendiri semasa hantar (kecuali pemohon)
            if ($recipient->id === $event->actionBy->id && ! in_array($newStatus, [
                'menunggu_penyelia', 'menunggu_pegawai',
            ])) {
                // Pemohon yang buat tindakan tetap terima notifikasi untuk dibatalkan/dsb
            }

            // Simpan notifikasi dalam DB
            Notification::create([
                'user_id'    => $recipient->id,
                'tajuk'      => $tajuk,
                'mesej'      => $mesej,
                'dibaca'     => false,
                'booking_id' => $booking->id,
            ]);

            // Hantar emel (dalam queue)
            Mail::to($recipient->email)
                ->queue(new BookingStatusMail(
                    booking: $booking,
                    recipientName: $recipient->name,
                    statusMessage: $mesej,
                ));
        }
    }

    /**
     * Bina tajuk dan mesej notifikasi berdasarkan status baharu.
     *
     * @return array{0: string, 1: string}
     */
    private function buildNotificationContent(string $newStatus, $booking): array
    {
        $destinasi = $booking->destinasi;
        $tarikh    = $booking->tarikh_mula
            ? $booking->tarikh_mula->format('d/m/Y')
            : '-';

        return match ($newStatus) {
            'menunggu_penyelia' => [
                'Tempahan Baru Menunggu Kelulusan',
                "Tempahan baru ke {$destinasi} pada {$tarikh} menunggu kelulusan anda.",
            ],
            'menunggu_pegawai' => [
                'Tempahan Diluluskan — Tugasan Kenderaan Diperlukan',
                "Tempahan ke {$destinasi} pada {$tarikh} telah diluluskan dan menunggu penugasan kenderaan.",
            ],
            'menunggu_pengesahan' => [
                'Kenderaan Telah Ditetapkan — Sila Sahkan',
                "Kenderaan telah ditetapkan untuk perjalanan ke {$destinasi} pada {$tarikh}. Sila sahkan tempahan anda.",
            ],
            'disahkan' => [
                'Tempahan Telah Disahkan',
                "Tempahan anda ke {$destinasi} pada {$tarikh} telah disahkan. Selamat berperjalanan!",
            ],
            'ditolak' => [
                'Tempahan Ditolak',
                "Maaf, tempahan anda ke {$destinasi} pada {$tarikh} telah ditolak.",
            ],
            'dibatalkan' => [
                'Tempahan Dibatalkan',
                "Tempahan ke {$destinasi} pada {$tarikh} telah dibatalkan.",
            ],
            default => [
                'Status Tempahan Dikemaskini',
                "Status tempahan ke {$destinasi} telah dikemaskini kepada {$newStatus}.",
            ],
        };
    }
}
