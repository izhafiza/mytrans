<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BookingStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * @param  Booking  $booking        Rekod tempahan berkaitan
     * @param  string   $recipientName  Nama penerima emel
     * @param  string   $statusMessage  Mesej status untuk dipaparkan dalam emel
     */
    public function __construct(
        public readonly Booking $booking,
        public readonly string  $recipientName,
        public readonly string  $statusMessage,
    ) {}

    /**
     * Maklumat pengepala emel.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Notifikasi Tempahan Kenderaan — ' . $this->getStatusLabel(),
        );
    }

    /**
     * Kandungan emel menggunakan Blade view.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.booking-status',
        );
    }

    /**
     * Label status yang mesra pengguna untuk tajuk emel.
     */
    private function getStatusLabel(): string
    {
        return match ($this->booking->status) {
            'menunggu_penyelia'   => 'Menunggu Kelulusan Penyelia',
            'menunggu_pegawai'    => 'Menunggu Penugasan Kenderaan',
            'menunggu_pengesahan' => 'Menunggu Pengesahan Pemohon',
            'disahkan'            => 'Disahkan',
            'ditolak'             => 'Ditolak',
            'dibatalkan'          => 'Dibatalkan',
            default               => ucfirst($this->booking->status),
        };
    }
}
