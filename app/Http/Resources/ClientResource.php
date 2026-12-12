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
            'industry' => new IndustryResource($this->whenLoaded('industry')),
            'profile_notes' => $this->profile_notes,
            'pipeline_stage' => $this->pipeline_stage,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
