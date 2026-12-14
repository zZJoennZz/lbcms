<?php

use App\Models\Client;
use App\Models\ClientServiceAssignment;
use App\Models\Service;
use App\Models\ServiceRecommendation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->actingAs($this->user);
});

it('compares assigned services with unavailed recommendations', function () {
    $client = Client::factory()->create();
    $assignedService = Service::factory()->create();
    $opportunityService = Service::factory()->create();

    $client->serviceAssignments()->create([
        'service_id' => $assignedService->id,
        'source' => ClientServiceAssignment::SOURCE_MANUAL,
        'status' => ClientServiceAssignment::STATUS_ACTIVE,
        'assigned_at' => now(),
    ]);

    ServiceRecommendation::factory()->for($client)->for($assignedService)->create([
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ]);
    $opportunity = ServiceRecommendation::factory()->for($client)->for($opportunityService)->create([
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ]);

    $this->getJson("/api/clients/{$client->id}/gap-analysis")
        ->assertOk()
        ->assertJsonPath('data.summary.assigned', 1)
        ->assertJsonPath('data.summary.open', 1)
        ->assertJsonPath('data.summary.declined', 0)
        ->assertJsonCount(1, 'data.actual')
        ->assertJsonCount(1, 'data.opportunities')
        ->assertJsonPath('data.opportunities.0.id', $opportunity->id);
});

it('allows an advisor to decline and reopen an opportunity with a follow-up date', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();
    $recommendation = ServiceRecommendation::factory()->for($client)->for($service)->create([
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ]);
    $followUpDate = now()->addDays(30)->toDateString();

    $this->putJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/review", [
        'status' => ServiceRecommendation::STATUS_DECLINED,
        'follow_up_at' => $followUpDate,
        'review_notes' => 'Client wants to revisit next month.',
    ])
        ->assertOk()
        ->assertJsonPath('data.status', ServiceRecommendation::STATUS_DECLINED)
        ->assertJsonPath('data.review_notes', 'Client wants to revisit next month.');

    $recommendation->refresh();

    expect($recommendation->status)->toBe(ServiceRecommendation::STATUS_DECLINED)
        ->and($recommendation->reviewed_by)->toBe($this->user->id)
        ->and($recommendation->follow_up_at->toDateString())->toBe($followUpDate)
        ->and($recommendation->reviewed_at)->not->toBeNull();

    $this->putJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/review", [
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ])
        ->assertOk()
        ->assertJsonPath('data.status', ServiceRecommendation::STATUS_SUGGESTED);

    expect($recommendation->fresh()->follow_up_at)->toBeNull();
});

it('prevents reviewing another client recommendation or an already assigned service', function () {
    $client = Client::factory()->create();
    $otherClient = Client::factory()->create();
    $service = Service::factory()->create();
    $recommendation = ServiceRecommendation::factory()->for($otherClient)->for($service)->create([
        'status' => ServiceRecommendation::STATUS_SUGGESTED,
    ]);

    $this->putJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/review", [
        'status' => ServiceRecommendation::STATUS_DECLINED,
    ])->assertNotFound();

    $recommendation->update(['client_id' => $client->id]);
    $client->serviceAssignments()->create([
        'service_id' => $service->id,
        'source' => ClientServiceAssignment::SOURCE_MANUAL,
        'status' => ClientServiceAssignment::STATUS_ACTIVE,
        'assigned_at' => now(),
    ]);

    $this->putJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/review", [
        'status' => ServiceRecommendation::STATUS_DECLINED,
    ])->assertStatus(409);
});

it('validates opportunity follow-up dates and review statuses', function () {
    $client = Client::factory()->create();
    $service = Service::factory()->create();
    $recommendation = ServiceRecommendation::factory()->for($client)->for($service)->create();

    $this->putJson("/api/clients/{$client->id}/service-recommendations/{$recommendation->id}/review", [
        'status' => 'invalid',
        'follow_up_at' => now()->subDay()->toDateString(),
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['status', 'follow_up_at']);
});
