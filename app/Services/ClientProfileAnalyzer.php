<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use JsonException;
use RuntimeException;

class ClientProfileAnalyzer
{
    /**
     * Analyze unstructured client notes and return validated profile insights.
     *
     * @return array{
     *     industry: string|null,
     *     company_size_indicators: array<int, string>,
     *     pain_points: array<int, string>,
     *     executive_snapshot: string,
     *     sentiment: string
     * }
     *
     * @throws ValidationException
     * @throws JsonException
     */
    public function analyze(string $notes): array
    {
        $apiKey = config('services.openrouter.api_key');

        if (blank($apiKey)) {
            throw new RuntimeException('OpenRouter API key is not configured.');
        }

        $response = Http::baseUrl(config('services.openrouter.base_url'))
            ->withToken($apiKey)
            ->acceptJson()
            ->timeout(45)
            ->post('/chat/completions', [
                'model' => config('services.openrouter.model'),
                'temperature' => 0.2,
                'response_format' => [
                    'type' => 'json_object',
                ],
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => implode("\n", [
                            'You are a senior business analyst.',
                            'Analyze the supplied client note and extract only information explicitly supported by the note.',
                            'Do not invent company details, pain points, or business context.',
                            'Return one JSON object with exactly these keys:',
                            '- industry: string or null',
                            '- company_size_indicators: array of concise strings',
                            '- pain_points: array of explicit pain points',
                            '- executive_snapshot: exactly three concise sentences summarizing the client and their stated needs',
                            '- sentiment: one of "Urgent", "Price Sensitive", "Exploring Options", or "Neutral"',
                            'Use null or an empty array when the note does not provide enough information.',
                            'Return valid JSON only.',
                        ]),
                    ],
                    [
                        'role' => 'user',
                        'content' => $notes,
                    ],
                ],
            ])
            ->throw();

        $content = $response->json('choices.0.message.content');

        if (! is_string($content) || blank($content)) {
            throw new RuntimeException('OpenRouter returned an empty profile analysis.');
        }

        $insights = json_decode($content, true, 512, JSON_THROW_ON_ERROR);

        if (! is_array($insights)) {
            throw new RuntimeException('OpenRouter returned an invalid profile analysis.');
        }

        $validated = Validator::make($insights, [
            'industry' => ['present', 'nullable', 'string', 'max:255'],
            'company_size_indicators' => ['required', 'array'],
            'company_size_indicators.*' => ['required', 'string', 'max:255'],
            'pain_points' => ['required', 'array'],
            'pain_points.*' => ['required', 'string', 'max:500'],
            'executive_snapshot' => ['required', 'string', 'max:1500'],
            'sentiment' => ['required', 'string', 'in:Urgent,Price Sensitive,Exploring Options,Neutral'],
        ])->validate();

        $sentences = preg_split('/(?<=[.!?])\s+/u', trim($validated['executive_snapshot']));

        if (count($sentences) !== 3) {
            throw new RuntimeException('OpenRouter returned an executive snapshot that is not three sentences.');
        }

        return $validated;
    }
}
