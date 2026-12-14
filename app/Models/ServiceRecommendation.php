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

    public const STATUS_DECLINED = 'declined';

    protected $fillable = [
        'client_id',
        'service_id',
        'generation_id',
        'relevance_score',
        'reason',
        'matched_triggers',
        'status',
        'follow_up_days',
        'follow_up_reason',
        'follow_up_at',
        'reviewed_at',
        'reviewed_by',
        'review_notes',
    ];

    protected function casts(): array
    {
        return [
            'relevance_score' => 'decimal:2',
            'matched_triggers' => 'array',
            'follow_up_at' => 'datetime',
            'reviewed_at' => 'datetime',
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

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function assignment(): HasOne
    {
        return $this->hasOne(ClientServiceAssignment::class);
    }
}
