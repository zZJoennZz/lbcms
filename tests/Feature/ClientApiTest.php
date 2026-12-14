<?php

use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

it('lists clients', function () {
    Client::factory()->count(2)->create();

    $this->getJson('/api/clients')
        ->assertOk()
        ->assertJsonCount(2, 'data');
});

it('creates a client', function () {
    $payload = [
        'client_name' => 'Jordan Lee',
        'company_name' => 'Northstar Logistics',
        'profile_notes' => 'Interested in fleet coverage.',
        'pipeline_stage' => 'Qualification',
    ];

    $this->postJson('/api/clients', $payload)
        ->assertCreated()
        ->assertJsonPath('data.client_name', 'Jordan Lee')
        ->assertJsonPath('data.company_name', 'Northstar Logistics')
        ->assertJsonPath('data.pipeline_stage', 'Qualification');

    $this->assertDatabaseHas('clients', $payload);
});

it('requires a client name when creating a client', function () {
    $this->postJson('/api/clients', [
        'company_name' => 'Northstar Logistics',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['client_name']);
});

it('rejects an unsupported pipeline stage', function () {
    $this->postJson('/api/clients', [
        'client_name' => 'Jordan Lee',
        'pipeline_stage' => 'Unqualified',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['pipeline_stage']);
});

it('shows a client', function () {
    $client = Client::factory()->create([
        'client_name' => 'Jordan Lee',
    ]);

    $this->getJson("/api/clients/{$client->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $client->id)
        ->assertJsonPath('data.client_name', 'Jordan Lee');
});

it('updates a client', function () {
    $client = Client::factory()->create([
        'client_name' => 'Jordan Lee',
    ]);

    $this->putJson("/api/clients/{$client->id}", [
        'client_name' => 'Jordan A. Lee',
        'pipeline_stage' => 'Proposal Sent',
    ])->assertOk()
        ->assertJsonPath('data.client_name', 'Jordan A. Lee')
        ->assertJsonPath('data.pipeline_stage', 'Proposal Sent');

    $this->assertDatabaseHas('clients', [
        'id' => $client->id,
        'client_name' => 'Jordan A. Lee',
        'pipeline_stage' => 'Proposal Sent',
    ]);
});

it('soft deletes a client', function () {
    $client = Client::factory()->create();

    $this->deleteJson("/api/clients/{$client->id}")
        ->assertNoContent();

    $this->assertSoftDeleted('clients', [
        'id' => $client->id,
    ]);
});
