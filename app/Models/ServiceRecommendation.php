<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ServiceRecommendation extends Model
{
    use HasFactory;

    public const STATUS_SUGGESTED = 'suggested';

    public const STATUS_ACCEPTED = 'accepted';

    public const STATUS_DISMISSED = 'dismissed';

    protected $fillable = [
        'client_id',
        'service_id',
        'generation_id',
        'relevance_score',
        'reason',
        'matched_triggers',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'relevance_score' => 'decimal:2',
            'matched_triggers' => 'array',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function assignment(): HasOne
    {
        return $this->hasOne(ClientServiceAssignment::class);
    }
}
