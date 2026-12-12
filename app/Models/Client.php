<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;\nuse Illuminate\Database\Eloquent\Relations\HasOne;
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

    public function profileInsight(): HasOne\n    {\n        return $this->hasOne(ClientProfileInsight::class);\n    }\n\n    public function industry(): BelongsTo
    {
        return $this->belongsTo(Industry::class);
    }
}
