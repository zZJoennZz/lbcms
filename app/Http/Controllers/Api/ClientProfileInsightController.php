<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveClientProfileInsightRequest;
use App\Models\Client;
use Illuminate\Http\JsonResponse;

class ClientProfileInsightController extends Controller
{
    public function update(SaveClientProfileInsightRequest $request, Client $client): JsonResponse
    {
        $validated = $request->validated();
        $currentNotesHash = hash('sha256', (string) $client->profile_notes);
        $submittedNotesHash = hash('sha256', $validated['source_notes']);

        if (! hash_equals($currentNotesHash, $submittedNotesHash)) {
            return response()->json([
                'message' => 'The client notes have changed. Generate a new profile draft before saving these insights.',
            ], 409);
        }

        $insight = $client->profileInsight()->updateOrCreate(
            ['client_id' => $client->id],
            [
                'industry' => $validated['industry'] ?? null,
                'company_size_indicators' => $validated['company_size_indicators'],
                'pain_points' => $validated['pain_points'],
                'executive_snapshot' => $validated['executive_snapshot'],
                'sentiment' => $validated['sentiment'],
                'source_notes_hash' => $currentNotesHash,
            ],
        );

        return response()->json([
            'data' => [
                'id' => $insight->id,
                'client_id' => $insight->client_id,
                'industry' => $insight->industry,
                'company_size_indicators' => $insight->company_size_indicators,
                'pain_points' => $insight->pain_points,
                'executive_snapshot' => $insight->executive_snapshot,
                'sentiment' => $insight->sentiment,
                'created_at' => $insight->created_at,
                'updated_at' => $insight->updated_at,
            ],
        ]);
    }
}
