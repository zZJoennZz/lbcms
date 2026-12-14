<?php

namespace App\Services;

use App\Models\Client;
use App\Models\Service;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

class ServiceRecommendationGenerator
{
    /**
     * @return array{generation_id: string, recommendations: array<int, array<string, mixed>>}
     */
    public function generate(Client $client): array
    {
        $apiKey = config('services.openrouter.api_key');

        if (blank($apiKey)) {
            throw new RuntimeException('OpenRouter API key is not configured.');
        }

        $services = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->whereHas('category', fn ($query) => $query->where('is_active', true))
            ->get();

        if ($services->isEmpty()) {
            throw new RuntimeException('No active services are available in the catalog.');
        }

        $catalog = $services->map(fn (Service $service): array => [
            'id' => $service->id,
            'type' => $service->type,
            'name' => $service->name,
            'category' => $service->category?->name,
            'description' => $service->description,
            'semantic_keywords' => $service->semantic_keywords,
            'trigger_conditions' => $service->trigger_conditions,
        ])->values()->all();

        $insight = $client->profileInsight;
        $clientContext = [
            'client_name' => $client->client_name,
            'company_name' => $client->company_name,
            'original_notes' => $client->profile_notes,
            'approved_profile' => $insight ? [
                'industry' => $insight->industry,
                'company_size_indicators' => $insight->company_size_indicators,
                'pain_points' => $insight->pain_points,
                'executive_snapshot' => $insight->executive_snapshot,
                'sentiment' => $insight->sentiment,
            ] : null,
        ];

        $response = Http::baseUrl(config('services.openrouter.base_url'))
            ->withToken($apiKey)
            ->acceptJson()
            ->timeout(45)
            ->post('/chat/completions', [
                'model' => config('services.openrouter.model'),
                'temperature' => 0.2,
                'response_format' => ['type' => 'json_object'],
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => implode("\n", [
                            'You are a sales advisor matching client needs to a fixed service catalog.',
                            'Recommend up to three services that directly address explicit client needs.',
                            'Only return service IDs present in the supplied catalog. Never invent services, benefits, eligibility, savings, or business facts.',
                            'Use the keywords and trigger conditions as matching evidence, not as proof that a client meets eligibility requirements.',
                            'Return JSON with a recommendations array. Each item must contain service_id (integer), relevance_score (number from 0 to 100), reason (specific explanation grounded in the client context), matched_triggers (array of exact catalog trigger conditions supported by the context), follow_up_days (integer from 1 to 180 or null), and follow_up_reason (short explanation or null).',
                            'Suggest a follow-up interval only when the client context supports one. Do not invent deadlines, external events, or urgency. Use null for both follow-up fields when there is not enough context.',
                            'Do not return a recommendation without a clear supported reason. Return an empty array when nothing is relevant.',
                        ]),
                    ],
                    [
                        'role' => 'user',
                        'content' => json_encode([
                            'client' => $clientContext,
                            'catalog' => $catalog,
                        ], JSON_THROW_ON_ERROR),
                    ],
                ],
            ])
            ->throw();

        $content = $response->json('choices.0.message.content');

        if (! is_string($content) || blank($content)) {
            throw new RuntimeException('OpenRouter returned an empty service recommendation response.');
        }

        $result = json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        $validated = Validator::make($result, [
            'recommendations' => ['required', 'array', 'max:3'],
            'recommendations.*.service_id' => ['required', 'integer', 'distinct'],
            'recommendations.*.relevance_score' => ['required', 'numeric', 'between:0,100'],
            'recommendations.*.reason' => ['required', 'string', 'max:2000'],
            'recommendations.*.matched_triggers' => ['required', 'array', 'max:20'],
            'recommendations.*.matched_triggers.*' => ['required', 'string', 'max:500'],
            'recommendations.*.follow_up_days' => ['nullable', 'integer', 'between:1,180'],
            'recommendations.*.follow_up_reason' => ['nullable', 'string', 'max:500'],
        ])->validate();

        $catalogById = $services->keyBy('id');

        foreach ($validated['recommendations'] as $recommendation) {
            $service = $catalogById->get($recommendation['service_id']);

            if (! $service) {
                throw new RuntimeException('OpenRouter returned a service that is not in the active catalog.');
            }

            $allowedTriggers = $service->trigger_conditions ?? [];

            if (array_diff($recommendation['matched_triggers'], $allowedTriggers)) {
                throw new RuntimeException('OpenRouter returned an unsupported service trigger.');
            }
        }

        return [
            'generation_id' => (string) Str::uuid(),
            'recommendations' => $validated['recommendations'],
        ];
    }
}
