<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FaultAttachment extends Model
{
    use HasFactory;

    protected $fillable = [
        'fault_id',
        'file_path',
        'file_name',
        'file_type',
    ];

    public function fault(): BelongsTo
    {
        return $this->belongsTo(Fault::class);
    }
}