<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('plat_nombor')->unique();
            $table->string('jenis'); // e.g. kereta, van, lori
            $table->unsignedInteger('kapasiti');
            $table->enum('status', ['tersedia', 'dalam_perjalanan', 'penyelenggaraan'])->default('tersedia');
            $table->string('warna')->nullable();
            $table->year('tahun')->nullable();
            $table->text('catatan')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
