<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Notifikasi Tempahan Kenderaan</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #f3f4f6;
      color: #1f2937;
      line-height: 1.6;
    }
    .wrapper {
      max-width: 600px;
      margin: 32px auto;
      background: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .header {
      background-color: #1d4ed8;
      padding: 24px 32px;
    }
    .header h1 {
      color: #ffffff;
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }
    .header p {
      color: #bfdbfe;
      font-size: 13px;
      margin-top: 4px;
    }
    .body {
      padding: 32px;
    }
    .greeting {
      font-size: 15px;
      color: #374151;
      margin-bottom: 16px;
    }
    .message-box {
      background-color: #eff6ff;
      border-left: 4px solid #1d4ed8;
      padding: 14px 18px;
      border-radius: 0 6px 6px 0;
      margin-bottom: 24px;
    }
    .message-box p {
      font-size: 14px;
      color: #1e3a8a;
      font-weight: 500;
    }
    .details-heading {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6b7280;
      margin-bottom: 12px;
    }
    .details-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 28px;
    }
    .details-table tr {
      border-bottom: 1px solid #f3f4f6;
    }
    .details-table tr:last-child {
      border-bottom: none;
    }
    .details-table td {
      padding: 10px 0;
      font-size: 14px;
      vertical-align: top;
    }
    .details-table td:first-child {
      color: #6b7280;
      width: 44%;
      padding-right: 12px;
    }
    .details-table td:last-child {
      color: #111827;
      font-weight: 500;
    }
    .status-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
    }
    .status-menunggu_penyelia   { background: #fef3c7; color: #92400e; }
    .status-menunggu_pegawai    { background: #dbeafe; color: #1e40af; }
    .status-menunggu_pengesahan { background: #ede9fe; color: #5b21b6; }
    .status-disahkan            { background: #d1fae5; color: #065f46; }
    .status-ditolak             { background: #fee2e2; color: #991b1b; }
    .status-dibatalkan          { background: #f3f4f6; color: #374151; }
    .cta-wrapper {
      text-align: center;
      margin: 28px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: #1d4ed8;
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 28px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
    }
    .footer {
      background-color: #f9fafb;
      border-top: 1px solid #e5e7eb;
      padding: 20px 32px;
      text-align: center;
    }
    .footer p {
      font-size: 12px;
      color: #9ca3af;
    }
  </style>
</head>
<body>
  <div class="wrapper">

    {{-- ── Header ─────────────────────────────────────────────────────────── --}}
    <div class="header">
      <h1>Sistem Tempahan Kenderaan Jabatan</h1>
      <p>Notifikasi Status Tempahan</p>
    </div>

    {{-- ── Body ──────────────────────────────────────────────────────────── --}}
    <div class="body">

      <p class="greeting">Salam sejahtera, <strong>{{ $recipientName }}</strong>,</p>

      {{-- Mesej status --}}
      <div class="message-box">
        <p>{{ $statusMessage }}</p>
      </div>

      {{-- Butiran tempahan --}}
      <p class="details-heading">Butiran Tempahan</p>

      <table class="details-table">
        <tr>
          <td>ID Tempahan</td>
          <td>#{{ $booking->id }}</td>
        </tr>
        <tr>
          <td>Destinasi</td>
          <td>{{ $booking->destinasi }}</td>
        </tr>
        <tr>
          <td>Tujuan</td>
          <td>{{ $booking->tujuan }}</td>
        </tr>
        <tr>
          <td>Tarikh Mula</td>
          <td>{{ $booking->tarikh_mula?->format('d M Y, h:i A') ?? '-' }}</td>
        </tr>
        <tr>
          <td>Tarikh Tamat</td>
          <td>{{ $booking->tarikh_tamat?->format('d M Y, h:i A') ?? '-' }}</td>
        </tr>
        <tr>
          <td>Pemohon</td>
          <td>{{ $booking->user?->name ?? '-' }}</td>
        </tr>
        @if ($booking->vehicle)
        <tr>
          <td>Kenderaan</td>
          <td>{{ $booking->vehicle->plat_nombor }} ({{ $booking->vehicle->jenis }})</td>
        </tr>
        @endif
        <tr>
          <td>Status Semasa</td>
          <td>
            <span class="status-badge status-{{ $booking->status }}">
              @php
                $statusLabels = [
                  'menunggu_penyelia'   => 'Menunggu Penyelia',
                  'menunggu_pegawai'    => 'Menunggu Pegawai Kenderaan',
                  'menunggu_pengesahan' => 'Menunggu Pengesahan',
                  'disahkan'            => 'Disahkan',
                  'ditolak'             => 'Ditolak',
                  'dibatalkan'          => 'Dibatalkan',
                ];
              @endphp
              {{ $statusLabels[$booking->status] ?? $booking->status }}
            </span>
          </td>
        </tr>
      </table>

      {{-- Butang CTA --}}
      <div class="cta-wrapper">
        <a href="{{ env('FRONTEND_URL', 'http://localhost:5173') }}/bookings" class="cta-button">
          Lihat Tempahan
        </a>
      </div>

    </div>{{-- /.body --}}

    {{-- ── Footer ─────────────────────────────────────────────────────────── --}}
    <div class="footer">
      <p>Emel ini dihantar secara automatik oleh Sistem Tempahan Kenderaan Jabatan.</p>
      <p style="margin-top: 4px;">Sila jangan balas emel ini.</p>
    </div>

  </div>
</body>
</html>
