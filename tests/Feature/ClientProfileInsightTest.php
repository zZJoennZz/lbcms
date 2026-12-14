<?php

use App\Models\Client;
use App\Models\ClientProfileInsight;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

function approvedProfileInsightPayload(string $notes): array
{
    return [
        'source_notes' => $notes,
        'industry' => 'Logistics',
        'company_size_indicators' => ['Operates across multiple regions'],
        'pain_points' => ['Fleet coverage gaps'],
        'executive_snapshot' => 'The client operates in logistics. The client identified fleet coverage gaps. The client is exploring suitable coverage options.',
        'sentiment' => 'Exploring Options',
    ];
}

it('saves approved profile insights for the current client notes', function () {
    $notes = 'The company operates across three regions and needs fleet coverage.';
    $client = Client::factory()->create(['profile_notes' => $notes]);

    $this->putJson("/api/clients/{$client->id}/profile-insight", approvedProfileInsightPayload($notes))
        ->assertOk()
        ->assertJsonPath('data.client_id', $client->id)
        ->assertJsonPath('data.industry', 'Logistics')
        ->assertJsonPath('data.sentiment', 'Exploring Options');

    $this->assertDatabaseHas('client_profile_insights', [
        'client_id' => $client->id,
        'industry' => 'Logistics',
        'sentiment' => 'Exploring Options',
        'source_notes_hash' => hash('sha256', $notes),
    ]);

    $this->getJson("/api/clients/{$client->id}")
        ->assertOk()
        ->assertJsonPath('data.profile_insight.industry', 'Logistics')
        ->assertJsonPath('data.profile_insight.sentiment', 'Exploring Options');
});

it('rejects approved insights when the client notes have changed', function () {
    $client = Client::factory()->create([
        'profile_notes' => 'The client needs fleet coverage for regional operations.',
    ]);

    $payload = approvedProfileInsightPayload('The client needs fleet coverage for regional operations.');
    $payload['source_notes'] = 'The client needs fleet coverage for regional operations and has changed priorities.';

    $this->putJson("/api/clients/{$client->id}/profile-insight", $payload)
        ->assertStatus(409)
        ->assertJsonPath('message', 'The client notes have changed. Generate a new profile draft before saving these insights.');

    $this->assertDatabaseCount('client_profile_insights', 0);
});

it('validates the approved profile insight fields', function () {
    $client = Client::factory()->create([
        'profile_notes' => 'The client needs fleet coverage for regional operations.',
    ]);

    $payload = approvedProfileInsightPayload($client->profile_notes);
    $payload['sentiment'] = 'Unknown';
    $payload['executive_snapshot'] = 'Only one sentence.';

    $this->putJson("/api/clients/{$client->id}/profile-insight", $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['sentiment', 'executive_snapshot']);
});

it('updates the existing insight instead of creating a duplicate', function () {
    $notes = 'The client needs fleet coverage for regional operations.';
    $client = Client::factory()->create(['profile_notes' => $notes]);
    $payload = approvedProfileInsightPayload($notes);

    $this->putJson("/api/clients/{$client->id}/profile-insight", $payload)->assertOk();

    $payload['sentiment'] = 'Urgent';

    $this->putJson("/api/clients/{$client->id}/profile-insight", $payload)
        ->assertOk()
        ->assertJsonPath('data.sentiment', 'Urgent');

    expect(ClientProfileInsight::query()->where('client_id', $client->id)->count())->toBe(1);
});
