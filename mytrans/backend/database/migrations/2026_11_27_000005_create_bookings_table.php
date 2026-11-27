<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('vehicle_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('driver_id')->nullable()->constrained()->onDelete('set null');
            $table->dateTime('tarikh_mula');
            $table->dateTime('tarikh_tamat');
            $table->string('destinasi');
            $table->text('tujuan');
            $table->unsignedInteger('bilangan_penumpang');
            $table->string('jenis_kenderaan'); // jenis yang dipohon
            $table->boolean('perlukan_pemandu')->default(false);
            $table->decimal('anggaran_km', 8, 2)->nullable();
            $table->enum('status', [
                'menunggu_penyelia',
                'menunggu_pegawai',
                'menunggu_pengesahan',
                'disahkan',
                'ditolak',
                'dibatalkan',
            ])->default('menunggu_penyelia');
            $table->text('catatan_pemohon')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
