<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Problem extends Model
{
    // Seuls ces champs peuvent être remplis depuis une requête validée.
    protected $fillable = [
        'user_id',
        'title',
        'category',
        'city',
        'neighborhood',
        'description',
        'photo_path',
        'initial_solution',
        'resolved_at',
        'resolution_result',
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
    ];

    // L'URL publique est calculée depuis le chemin de stockage, jamais enregistrée en base.
    protected $appends = ['photo_url'];

    public function getPhotoUrlAttribute(): ?string
    {
        return $this->photo_path
            ? Storage::disk('public')->url($this->photo_path)
            : null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function solutions(): HasMany
    {
        return $this->hasMany(Solution::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function reactions(): HasMany
    {
        return $this->hasMany(Reaction::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(AbuseReport::class);
    }
}
