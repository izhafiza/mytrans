<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class ScheduleExport implements FromCollection, WithHeadings, WithStyles, WithColumnWidths, WithTitle
{
    protected Collection $bookings;

    public function __construct(Collection $bookings)
    {
        $this->bookings = $bookings;
    }

    // ─── Tajuk lembaran kerja ─────────────────────────────────────────────────

    public function title(): string
    {
        return 'Jadual Tempahan';
    }

    // ─── Pengepala lajur ─────────────────────────────────────────────────────

    public function headings(): array
    {
        return [
            'No.',
            'Tarikh Mula',
            'Tarikh Tamat',
            'Pemohon',
            'Jabatan',
            'Destinasi',
            'Tujuan',
            'Kenderaan',
            'Pemandu',
            'Bilangan Penumpang',
            'Status',
        ];
    }

    // ─── Data baris ───────────────────────────────────────────────────────────

    public function collection(): Collection
    {
        $statusLabel = [
            'disahkan'            => 'Disahkan',
            'menunggu_pengesahan' => 'Menunggu Pengesahan',
            'menunggu_pegawai'    => 'Menunggu Pegawai Kenderaan',
            'menunggu_penyelia'   => 'Menunggu Penyelia',
            'ditolak'             => 'Ditolak',
            'dibatalkan'          => 'Dibatalkan',
        ];

        return $this->bookings->values()->map(function ($booking, $index) use ($statusLabel) {
            $kenderaan = $booking->vehicle
                ? "{$booking->vehicle->plat_nombor} ({$booking->vehicle->jenis})"
                : '-';

            return [
                'no'                 => $index + 1,
                'tarikh_mula'        => $booking->tarikh_mula->format('d/m/Y H:i'),
                'tarikh_tamat'       => $booking->tarikh_tamat->format('d/m/Y H:i'),
                'pemohon'            => $booking->user ? $booking->user->name : '-',
                'jabatan'            => $booking->user ? ($booking->user->jabatan ?? '-') : '-',
                'destinasi'          => $booking->destinasi,
                'tujuan'             => $booking->tujuan,
                'kenderaan'          => $kenderaan,
                'pemandu'            => $booking->driver ? $booking->driver->nama : '-',
                'bilangan_penumpang' => $booking->bilangan_penumpang,
                'status'             => $statusLabel[$booking->status] ?? $booking->status,
            ];
        });
    }

    // ─── Lebar lajur ─────────────────────────────────────────────────────────

    public function columnWidths(): array
    {
        return [
            'A' => 5,
            'B' => 18,
            'C' => 18,
            'D' => 22,
            'E' => 20,
            'F' => 28,
            'G' => 30,
            'H' => 22,
            'I' => 20,
            'J' => 10,
            'K' => 24,
        ];
    }

    // ─── Gaya sel ─────────────────────────────────────────────────────────────

    public function styles(Worksheet $sheet): array
    {
        return [
            // Baris pengepala — latar biru, teks putih, tebal
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType'   => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '2563EB'],
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical'   => Alignment::VERTICAL_CENTER,
                ],
            ],
        ];
    }
}
