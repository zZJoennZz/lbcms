<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Industry extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'code',
        'description',
        'icon',
        'color',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Auto-generate a unique slug when saving.
     */
    protected static function booted(): void
    {
        static::saving(function (Industry $industry) {
            if (blank($industry->slug)) {
                $base = Str::slug($industry->name);
                $slug = $base;
                $i = 1;
                while (static::withTrashed()->where('slug', $slug)->where('id', '!=', $industry->id ?? 0)->exists()) {
                    $slug = "{$base}-{$i}";
                    $i++;
                }
                $industry->slug = $slug;
            }
        });
    }

    public function clients(): HasMany
    {
        return $this->hasMany(Client::class);
    }

    /* ---------------- Scopes ---------------- */

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }

    /* ---------------- Accessors ---------------- */

    public function getIconOrDefaultAttribute(): string
    {
        return $this->icon ?: 'fas fa-industry';
    }

    public function getColorOrDefaultAttribute(): string
    {
        return $this->color ?: 'lime';
    }

    public function getInitialsAttribute(): string
    {
        return Str::of($this->name)->explode(' ')->take(2)->map(fn ($w) => Str::upper(Str::substr($w, 0, 1)))->implode('');
    }
}