<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Atribut yang boleh diisi secara mass-assignment.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'jabatan',
        'role_id',
        'is_active',
    ];

    /**
     * Atribut yang disembunyikan dalam serialisasi.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Atribut yang di-cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password'          => 'hashed',
        'is_active'         => 'boolean',
    ];

    /**
     * Semak sama ada pengguna mempunyai peranan tertentu (berdasarkan nama peranan).
     */
    public function hasRole(string $roleName): bool
    {
        return $this->role && $this->role->name === $roleName;
    }

    /**
     * Semak sama ada pengguna adalah pentadbir.
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('pentadbir');
    }

    /**
     * Relasi: peranan pengguna ini.
     */
    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    /**
     * Relasi: tempahan yang dibuat oleh pengguna ini.
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Relasi: notifikasi pengguna ini.
     */
    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    /**
     * Relasi: rekod kelulusan yang diberikan oleh pengguna ini.
     */
    public function approvalsGiven()
    {
        return $this->hasMany(BookingApproval::class, 'approver_id');
    }
}
