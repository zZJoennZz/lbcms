<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Client
 */
class ClientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_name' => $this->client_name,
            'company_name' => $this->company_name,
            'industry_id' => $this->industry_id,
            'industry' => $this->whenLoaded('industry', fn () => $this->industry ? [
                'id' => $this->industry->id,
                'name' => $this->industry->name,\n                'is_active' => $this->industry->is_active,
            ] : null),
            'profile_notes' => $this->profile_notes,
            'pipeline_stage' => $this->pipeline_stage,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'profile_insight' => $this->whenLoaded('profileInsight', function () {
                $insight = $this->profileInsight;

                if (! $insight) {
                    return null;
                }

                return [
                    'id' => $insight->id,
                    'industry' => $insight->industry,
                    'company_size_indicators' => $insight->company_size_indicators,
                    'pain_points' => $insight->pain_points,
                    'executive_snapshot' => $insight->executive_snapshot,
                    'sentiment' => $insight->sentiment,
                    'created_at' => $insight->created_at,
                    'updated_at' => $insight->updated_at,
                ];
            }),
        ];
    }
}
