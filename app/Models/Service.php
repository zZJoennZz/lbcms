<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'service_category_id',
        'type',
        'name',
        'slug',
        'description',
        'semantic_keywords',
        'trigger_conditions',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'semantic_keywords' => 'array',
            'trigger_conditions' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class, 'service_category_id');
    }

    public function recommendations(): HasMany
    {
        return $this->hasMany(ServiceRecommendation::class);
    }

    public function clientAssignments(): HasMany
    {
        return $this->hasMany(ClientServiceAssignment::class);
    }
}
