<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reaction extends Model
{
    // Le type est limité à "me_too" ou "support" par la validation de l'API.
    protected $fillable = ['problem_id', 'user_id', 'type'];

    public $timestamps = false;

    public function problem(): BelongsTo
    {
        return $this->belongsTo(Problem::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
