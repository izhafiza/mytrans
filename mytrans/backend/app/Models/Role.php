<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    protected $fillable = [
        'name',
        'display_name',
    ];

    /**
     * Relasi: pengguna yang mempunyai peranan ini.
     */
    public function users()
    {
        return $this->hasMany(User::class);
    }
}
