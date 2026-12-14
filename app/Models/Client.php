<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Client extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'client_name',
        'company_name',
        'industry_id',
        'profile_notes',
        'pipeline_stage',
    ];

    public function industry(): BelongsTo
    {
        return $this->belongsTo(Industry::class);
    }

    public function profileInsight(): HasOne
    {
        return $this->hasOne(ClientProfileInsight::class);
    }

    public function pipelineStageHistories(): HasMany
    {
        return $this->hasMany(ClientPipelineStageHistory::class);
    }

    public function serviceRecommendations(): HasMany
    {
        return $this->hasMany(ServiceRecommendation::class);
    }

    public function serviceAssignments(): HasMany
    {
        return $this->hasMany(ClientServiceAssignment::class);
    }
}
