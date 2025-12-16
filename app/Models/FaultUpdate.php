<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FaultUpdate extends Model
{
    use HasFactory;

    protected $fillable = [
        'fault_id',
        'user_id',
        'comment',
        'status',
    ];

    public function fault(): BelongsTo
    {
        return $this->belongsTo(Fault::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}