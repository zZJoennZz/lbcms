<?php

use App\Models\Client;
use App\Models\ClientServiceAssignment;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\ServiceRecommendation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

function servicePayload(ServiceCategory $category, array $overrides = []): array
{
    return array_merge([
        'service_category_id' => $category->id,
        'type' => 'service',
        'name' => 'Fleet Consultation',
        'slug' => 'fleet-consultation',
        'description' => 'Consultation for businesses managing vehicle fleets.',
        'semantic_keywords' => ['fleet', 'vehicles'],
        'trigger_conditions' => ['Operates multiple vehicles'],
        'is_active' => true,
    ], $overrides);
}

it('creates, updates, lists, and deletes catalog items', function () {
    $category = ServiceCategory::factory()->create();

    $this->postJson('/api/services', servicePayload($category))
        ->assertCreated()
        ->assertJsonPath('data.name', 'Fleet Consultation');

    $service = Service::query()->firstOrFail();

    $this->getJson('/api/services?type=service')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->putJson("/api/services/{$service->id}", servicePayload($category, [
        'name' => 'Fleet Advisory',
        'slug' => 'fleet-advisory',
    ]))
        ->assertOk()
        ->assertJsonPath('data.name', 'Fleet Advisory');

    $this->deleteJson("/api/services/{$service->id}")
        ->assertOk();

    expect(Service::query()->count())->toBe(0);
});

it('prevents deleting catalog items with client assignment history', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();

    $client->serviceAssignments()->create([
        'service_id' => $service->id,
        'source' => ClientServiceAssignment::SOURCE_MANUAL,
        'status' => ClientServiceAssignment::STATUS_ACTIVE,
        'assigned_at' => now(),
    ]);

    $this->deleteJson("/api/services/{$service->id}")
        ->assertStatus(409);

    expect($service->fresh())->not->toBeNull();
});

it('allows a client to manually receive an active catalog item', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();

    $this->postJson("/api/clients/{$client->id}/service-assignments", [
        'service_id' => $service->id,
        'notes' => 'Requested during consultation.',
    ])
        ->assertCreated()
        ->assertJsonPath('data.source', ClientServiceAssignment::SOURCE_MANUAL)
        ->assertJsonPath('data.service_id', $service->id);

    $this->getJson("/api/clients/{$client->id}/service-assignments")
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->postJson("/api/clients/{$client->id}/service-assignments", [
        'service_id' => $service->id,
    ])->assertStatus(409);
});

it('converts an AI suggestion into an assigned client service', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();
    $recommendation = ServiceRecommendation::factory()
        ->for($client)
        ->for($service)
        ->create([
            'status' => ServiceRecommendation::STATUS_SUGGESTED,
            'reason' => 'Matches the stated client need.',
        ]);

    $this->postJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/accept")
        ->assertCreated()
        ->assertJsonPath('data.source', ClientServiceAssignment::SOURCE_AI)
        ->assertJsonPath('data.service_recommendation_id', $recommendation->id);

    expect($recommendation->fresh()->status)->toBe(ServiceRecommendation::STATUS_ACCEPTED);
    expect($client->serviceAssignments()->count())->toBe(1);
});

it('removes an assignment without deleting its history', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();
    $assignment = $client->serviceAssignments()->create([
        'service_id' => $service->id,
        'source' => ClientServiceAssignment::SOURCE_MANUAL,
        'status' => ClientServiceAssignment::STATUS_ACTIVE,
        'assigned_at' => now(),
    ]);

    $this->deleteJson("/api/clients/{$client->id}/service-assignments/{$assignment->id}")
        ->assertOk();

    expect($assignment->fresh()->status)->toBe(ClientServiceAssignment::STATUS_CANCELLED);
});
