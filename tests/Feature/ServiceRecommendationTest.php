<?php

use App\Models\Client;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\ServiceRecommendation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    config([
        'services.openrouter.api_key' => 'test-key',
        'services.openrouter.base_url' => 'https://openrouter.ai/api/v1',
        'services.openrouter.model' => 'openai/gpt-4o-mini',
    ]);

    $this->actingAs(User::factory()->create());
});

it('lists active services in the service catalog', function () {
    $category = ServiceCategory::factory()->create();
    $activeService = Service::factory()->for($category, 'category')->create();
    Service::factory()->for($category, 'category')->create(['is_active' => false]);

    $this->getJson('/api/services')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $activeService->id);
});

it('generates and saves up to three catalog-backed recommendations', function () {
    $client = Client::factory()->create([
        'profile_notes' => 'The company operates a fleet and reports rising diesel costs.',
    ]);
    $category = ServiceCategory::factory()->create();
    $service = Service::factory()->for($category, 'category')->create([
        'name' => 'Fuel Hedging',
        'trigger_conditions' => ['Mentions rising fuel or diesel costs'],
    ]);

    $previousSuggestion = ServiceRecommendation::factory()->for($client)->for($service)->create([
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ]);
    $acceptedRecommendation = ServiceRecommendation::factory()->for($client)->for($service)->create([
        'status' => ServiceRecommendation::STATUS_ACCEPTED,
    ]);

    Http::fake([
        'https://openrouter.ai/api/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'content' => json_encode([
                        'recommendations' => [[
                            'service_id' => $service->id,
                            'relevance_score' => 92.5,
                            'reason' => 'The notes explicitly mention rising diesel costs.',
                            'matched_triggers' => ['Mentions rising fuel or diesel costs'],
                        ]],
                    ]),
                ],
            ]],
        ]),
    ]);

    $this->postJson("/api/clients/{$client->id}/service-recommendations/generate")
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.service_id', $service->id)
        ->assertJsonPath('data.0.status', ServiceRecommendation::STATUS_SUGGESTED);

    expect($previousSuggestion->fresh()->status)->toBe(ServiceRecommendation::STATUS_DISMISSED);
    expect($acceptedRecommendation->fresh()->status)->toBe(ServiceRecommendation::STATUS_ACCEPTED);
    expect($client->serviceRecommendations()->where('status', ServiceRecommendation::STATUS_SUGGESTED)->count())->toBe(1);

    Http::assertSent(fn ($request) => $request->url() === 'https://openrouter.ai/api/v1/chat/completions'
        && $request->hasHeader('Authorization', 'Bearer test-key'));
});

it('rejects recommendations for services outside the active catalog', function () {
    $client = Client::factory()->create();
    $category = ServiceCategory::factory()->create();
    $service = Service::factory()->for($category, 'category')->create();

    Http::fake([
        'https://openrouter.ai/api/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'content' => json_encode([
                        'recommendations' => [[
                            'service_id' => $service->id + 999,
                            'relevance_score' => 90,
                            'reason' => 'Unsupported service.',
                            'matched_triggers' => [],
                        ]],
                    ]),
                ],
            ]],
        ]),
    ]);

    $this->postJson("/api/clients/{$client->id}/service-recommendations/generate")
        ->assertStatus(502);

    expect($client->serviceRecommendations()->count())->toBe(0);
});
