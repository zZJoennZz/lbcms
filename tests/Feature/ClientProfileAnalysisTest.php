<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

it('analyzes client notes and returns validated profile insights', function () {
    config([
        'services.openrouter.api_key' => 'test-openrouter-key',
        'services.openrouter.model' => 'openai/gpt-4o-mini',
    ]);

    $notes = 'Met with the owner of a logistics firm. The company operates 30 trucks and is concerned about rising diesel prices and maintenance costs.';

    Http::fake([
        'https://openrouter.ai/api/v1/chat/completions' => Http::response([
            'choices' => [
                [
                    'message' => [
                        'content' => json_encode([
                            'industry' => 'Logistics',
                            'company_size_indicators' => ['30 trucks'],
                            'pain_points' => ['Rising diesel prices', 'Maintenance costs'],
                            'executive_snapshot' => 'The client operates a logistics firm. The company has a fleet of 30 trucks. The client is concerned about rising diesel prices and maintenance costs.',
                            'sentiment' => 'Price Sensitive',
                        ]),
                    ],
                ],
            ],
        ]),
    ]);

    $this->postJson('/api/clients/analyze-profile', [
        'notes' => $notes,
    ])
        ->assertOk()
        ->assertJsonPath('data.industry', 'Logistics')
        ->assertJsonPath('data.company_size_indicators.0', '30 trucks')
        ->assertJsonPath('data.pain_points.0', 'Rising diesel prices')
        ->assertJsonPath('data.sentiment', 'Price Sensitive');

    Http::assertSent(fn (Request $request) => $request->url() === 'https://openrouter.ai/api/v1/chat/completions'
        && $request->hasHeader('Authorization', 'Bearer test-openrouter-key')
        && $request['messages'][1]['content'] === $notes);
});

it('requires enough text to analyze', function () {
    $this->postJson('/api/clients/analyze-profile', [
        'notes' => 'Too short',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['notes']);
});

it('returns a safe error when OpenRouter is unavailable', function () {
    config([
        'services.openrouter.api_key' => 'test-openrouter-key',
    ]);

    Http::fake([
        'https://openrouter.ai/api/v1/chat/completions' => Http::response([
            'error' => ['message' => 'Provider unavailable'],
        ], 500),
    ]);

    $this->postJson('/api/clients/analyze-profile', [
        'notes' => 'A sufficiently long note about a client and their current business requirements.',
    ])
        ->assertStatus(502)
        ->assertJson([
            'message' => 'Unable to analyze the client notes right now. Please try again.',
        ]);
});
