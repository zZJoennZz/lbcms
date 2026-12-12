<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientProfileInsight extends Model
{
    protected $fillable = [
        'client_id',
        'industry',
        'company_size_indicators',
        'pain_points',
        'executive_snapshot',
        'sentiment',
        'source_notes_hash',
    ];

    protected function casts(): array
    {
        return [
            'company_size_indicators' => 'array',
            'pain_points' => 'array',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }
}
