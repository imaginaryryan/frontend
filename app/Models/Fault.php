<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Fault extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'latitude',
        'longitude',
        'address',
        'status',
        'severity',
        'impact',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'severity' => 'integer',
        'impact' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function updates(): HasMany
    {
        return $this->hasMany(FaultUpdate::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(FaultAttachment::class);
    }

    /**
     * Calculate priority based on severity, impact and time
     */
    public function calculatePriority(): float
    {
        $ageInHours = $this->created_at->diffInHours(now());
        $timeFactor = min(1.0, $ageInHours / 24); // Cap at 1.0 after 24 hours
        
        // Priority formula: (severity * impact) + time factor
        return ($this->severity * $this->impact) + $timeFactor;
    }
}