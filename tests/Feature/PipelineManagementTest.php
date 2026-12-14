<?php

use App\\Models\\Client;
use App\\Models\\ClientPipelineStageHistory;
use App\\Models\\User;
use Illuminate\\Foundation\\Testing\\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->actingAs($this->user);
});

it('lists clients for the pipeline board', function () {
    Client::factory()->count(3)->create();

    $this->getJson('/api/pipeline')
        ->assertOk()
        ->assertJsonCount(3, 'data');
});

it('records the initial pipeline stage when a client is created', function () {
    $response = $this->postJson('/api/clients', [
        'client_name' => 'Jordan Lee',
        'pipeline_stage' => 'Qualification',
    ])->assertCreated();

    $clientId = $response->json('data.id');

    $this->assertDatabaseHas('client_pipeline_stage_histories', [
        'client_id' => $clientId,
        'changed_by' => $this->user->id,
        'from_stage' => null,
        'to_stage' => 'Qualification',
    ]);
});

it('records pipeline stage changes and exposes the activity history', function () {
    $client = Client::factory()->create(['pipeline_stage' => 'Prospect']);

    $this->putJson("/api/clients/{$client->id}", [
        'pipeline_stage' => 'Qualification',
    ])->assertOk()->assertJsonPath('data.pipeline_stage', 'Qualification');

    $this->assertDatabaseHas('client_pipeline_stage_histories', [
        'client_id' => $client->id,
        'changed_by' => $this->user->id,
        'from_stage' => 'Prospect',
        'to_stage' => 'Qualification',
    ]);

    $this->getJson("/api/clients/{$client->id}/pipeline-history")
        ->assertOk()
        ->assertJsonPath('data.0.from_stage', 'Prospect')
        ->assertJsonPath('data.0.to_stage', 'Qualification')
        ->assertJsonPath('data.0.changed_by', trim($this->user->first_name.' '.$this->user->last_name));
});

it('does not create duplicate history when the stage remains unchanged', function () {
    $client = Client::factory()->create(['pipeline_stage' => 'Prospect']);

    $this->putJson("/api/clients/{$client->id}", [
        'pipeline_stage' => 'Prospect',
    ])->assertOk();

    expect(ClientPipelineStageHistory::query()->where('client_id', $client->id)->count())->toBe(0);
});

it('rejects unsupported pipeline stages', function () {
    $client = Client::factory()->create();

    $this->putJson("/api/clients/{$client->id}", [
        'pipeline_stage' => 'Unqualified',
    ])->assertUnprocessable()->assertJsonValidationErrors(['pipeline_stage']);
});
