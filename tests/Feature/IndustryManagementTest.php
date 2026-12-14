<?php

use App\\Models\\Client;
use App\\Models\\Industry;
use App\\Models\\User;
use Illuminate\\Foundation\\Testing\\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

it('creates, updates, lists, and deletes industries', function () {
    $this->postJson('/api/industries', [
        'name' => 'Professional Services',
        'slug' => 'professional-services',
        'code' => 'PRO_SERV',
        'description' => 'Professional advisory businesses.',
        'is_active' => true,
        'sort_order' => 3,
    ])->assertCreated()
        ->assertJsonPath('data.name', 'Professional Services');

    $industry = Industry::query()->firstOrFail();

    $this->getJson('/api/industries')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->putJson("/api/industries/{$industry->id}", [
        'name' => 'Business Services',
        'slug' => 'business-services',
        'code' => 'BUS_SERV',
        'is_active' => false,
    ])->assertOk()
        ->assertJsonPath('data.name', 'Business Services')
        ->assertJsonPath('data.is_active', false);

    $this->getJson('/api/industries')
        ->assertOk()
        ->assertJsonCount(0, 'data');

    $this->getJson('/api/industries?active_only=false')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->deleteJson("/api/industries/{$industry->id}")
        ->assertOk();

    expect(Industry::withTrashed()->find($industry->id)->trashed())->toBeTrue();
});

it('prevents deleting an industry assigned to a client', function () {
    $industry = Industry::query()->create(['name' => 'Healthcare', 'slug' => 'healthcare']);
    Client::factory()->create(['industry_id' => $industry->id]);

    $this->deleteJson("/api/industries/{$industry->id}")
        ->assertStatus(409);

    expect($industry->fresh())->not->toBeNull();
});

it('validates industry names and unique codes', function () {
    Industry::query()->create([
        'name' => 'Technology',
        'code' => 'TECH',
    ]);

    $this->postJson('/api/industries', [
        'name' => 'Technology',
        'code' => 'TECH',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'code']);
});
