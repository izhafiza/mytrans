<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Jadual Tempahan Kenderaan</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 10px;
            color: #1f2328;
            line-height: 1.4;
        }

        /* ─── Header ─────────────────────────────────────── */
        .header {
            border-bottom: 2px solid #2563eb;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }
        .sistem-nama {
            font-size: 14px;
            font-weight: bold;
            color: #2563eb;
        }
        .laporan-tajuk {
            font-size: 11px;
            font-weight: bold;
            color: #1f2328;
            margin-top: 2px;
        }
        .tarikh-cetak {
            font-size: 9px;
            color: #57606a;
            text-align: right;
        }
        .penapis-info {
            margin-top: 8px;
            padding: 6px 8px;
            background-color: #f7f8fa;
            border: 1px solid #e5e7eb;
            border-radius: 3px;
            font-size: 9px;
            color: #57606a;
        }
        .penapis-info span {
            margin-right: 16px;
        }

        /* ─── Jadual ─────────────────────────────────────── */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        thead tr {
            background-color: #2563eb;
            color: #ffffff;
        }
        thead th {
            padding: 7px 6px;
            text-align: left;
            font-size: 9px;
            font-weight: bold;
            border: 1px solid #1d4ed8;
        }
        tbody tr:nth-child(even) {
            background-color: #f7f8fa;
        }
        tbody tr:hover {
            background-color: #eff6ff;
        }
        tbody td {
            padding: 6px 6px;
            border: 1px solid #e5e7eb;
            font-size: 9px;
            vertical-align: top;
        }
        .col-no {
            width: 3%;
            text-align: center;
        }
        .col-tarikh-mula {
            width: 11%;
        }
        .col-tarikh-tamat {
            width: 11%;
        }
        .col-pemohon {
            width: 13%;
        }
        .col-destinasi {
            width: 20%;
        }
        .col-kenderaan {
            width: 13%;
        }
        .col-pemandu {
            width: 13%;
        }
        .col-status {
            width: 10%;
        }

        /* ─── Badge Status ───────────────────────────────── */
        .badge {
            display: inline-block;
            padding: 1px 5px;
            border-radius: 3px;
            font-size: 8px;
            font-weight: bold;
        }
        .badge-disahkan            { background-color: #dcfce7; color: #16a34a; }
        .badge-menunggu_pengesahan { background-color: #fef9c3; color: #ca8a04; }
        .badge-menunggu_pegawai    { background-color: #dbeafe; color: #2563eb; }
        .badge-menunggu_penyelia   { background-color: #f3e8ff; color: #9333ea; }
        .badge-ditolak             { background-color: #fee2e2; color: #dc2626; }
        .badge-dibatalkan          { background-color: #f3f4f6; color: #6b7280; }

        /* ─── Footer ─────────────────────────────────────── */
        .footer {
            margin-top: 16px;
            padding-top: 8px;
            border-top: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            font-size: 8px;
            color: #57606a;
        }
        .jumlah-rekod {
            font-weight: bold;
            color: #1f2328;
        }
    </style>
</head>
<body>

    {{-- ─── Header ─────────────────────────────────────────────────────────── --}}
    <div class="header">
        <div class="header-top">
            <div>
                <div class="sistem-nama">Sistem Tempahan Kenderaan Jabatan</div>
                <div class="laporan-tajuk">Laporan Jadual Penggunaan Kenderaan</div>
            </div>
            <div class="tarikh-cetak">
                Tarikh Cetak:<br>
                <strong>{{ $tarikh_cetak }}</strong>
            </div>
        </div>

        {{-- Maklumat penapis yang digunakan --}}
        @if(array_filter($penapis))
        <div class="penapis-info">
            <strong>Penapis:</strong>
            @if($penapis['from'])
                <span>Dari: <strong>{{ \Carbon\Carbon::parse($penapis['from'])->format('d/m/Y') }}</strong></span>
            @endif
            @if($penapis['to'])
                <span>Hingga: <strong>{{ \Carbon\Carbon::parse($penapis['to'])->format('d/m/Y') }}</strong></span>
            @endif
            @if($penapis['status'])
                <span>Status: <strong>{{ str_replace('_', ' ', $penapis['status']) }}</strong></span>
            @endif
            @if($penapis['jabatan'])
                <span>Jabatan: <strong>{{ $penapis['jabatan'] }}</strong></span>
            @endif
        </div>
        @endif
    </div>

    {{-- ─── Jadual Data ─────────────────────────────────────────────────────── --}}
    @if($bookings->isEmpty())
        <p style="text-align:center; color:#57606a; margin-top:30px;">
            Tiada rekod tempahan ditemui berdasarkan penapis yang diberikan.
        </p>
    @else
    <table>
        <thead>
            <tr>
                <th class="col-no">No.</th>
                <th class="col-tarikh-mula">Tarikh Mula</th>
                <th class="col-tarikh-tamat">Tarikh Tamat</th>
                <th class="col-pemohon">Pemohon</th>
                <th class="col-destinasi">Destinasi</th>
                <th class="col-kenderaan">Kenderaan</th>
                <th class="col-pemandu">Pemandu</th>
                <th class="col-status">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($bookings as $index => $booking)
            <tr>
                <td class="col-no">{{ $index + 1 }}</td>
                <td class="col-tarikh-mula">{{ $booking->tarikh_mula->format('d/m/Y H:i') }}</td>
                <td class="col-tarikh-tamat">{{ $booking->tarikh_tamat->format('d/m/Y H:i') }}</td>
                <td class="col-pemohon">
                    {{ $booking->user ? $booking->user->name : '-' }}
                    @if($booking->user && $booking->user->jabatan)
                        <br><span style="color:#57606a;">{{ $booking->user->jabatan }}</span>
                    @endif
                </td>
                <td class="col-destinasi">{{ $booking->destinasi }}</td>
                <td class="col-kenderaan">
                    @if($booking->vehicle)
                        {{ $booking->vehicle->plat_nombor }}<br>
                        <span style="color:#57606a;">{{ $booking->vehicle->jenis }}</span>
                    @else
                        -
                    @endif
                </td>
                <td class="col-pemandu">{{ $booking->driver ? $booking->driver->nama : '-' }}</td>
                <td class="col-status">
                    <span class="badge badge-{{ $booking->status }}">
                        @php
                            $statusLabel = [
                                'disahkan'            => 'Disahkan',
                                'menunggu_pengesahan' => 'Mngu Pengesahan',
                                'menunggu_pegawai'    => 'Mngu Pegawai',
                                'menunggu_penyelia'   => 'Mngu Penyelia',
                                'ditolak'             => 'Ditolak',
                                'dibatalkan'          => 'Dibatalkan',
                            ][$booking->status] ?? $booking->status;
                        @endphp
                        {{ $statusLabel }}
                    </span>
                </td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    {{-- ─── Footer ─────────────────────────────────────────────────────────── --}}
    <div class="footer">
        <div>
            <span class="jumlah-rekod">Jumlah Rekod: {{ $bookings->count() }}</span>
        </div>
        <div>
            Sistem Tempahan Kenderaan Jabatan &mdash; Laporan dijana secara automatik
        </div>
    </div>

</body>
</html>
