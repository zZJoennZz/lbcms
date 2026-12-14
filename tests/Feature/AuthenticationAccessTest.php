<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests cannot access application APIs', function () {
    $this->getJson('/api/clients')->assertUnauthorized();
    $this->getJson('/api/services')->assertUnauthorized();
});

test('users can sign in and sign out', function () {
    $user = User::factory()->create(['password' => 'secret-password']);

    $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'secret-password',
    ])->assertOk()->assertJsonPath('data.id', $user->id);

    $this->getJson('/api/me')->assertOk()->assertJsonPath('data.id', $user->id);
    $this->postJson('/api/logout')->assertOk();
    $this->getJson('/api/me')->assertUnauthorized();
});

test('only administrators can create accounts and list users', function () {
    $advisor = User::factory()->create();
    $this->actingAs($advisor)->getJson('/api/users')->assertForbidden();
    $this->actingAs($advisor)->postJson('/api/users', [])->assertForbidden();

    $admin = User::factory()->create(['is_admin' => true]);
    $this->actingAs($admin)->postJson('/api/users', [
        'first_name' => 'New',
        'last_name' => 'Advisor',
        'email' => 'advisor@example.com',
        'password' => 'secure-password',
        'password_confirmation' => 'secure-password',
    ])->assertCreated()->assertJsonPath('data.is_admin', false);
});

test('users can update their own accounts but cannot change their role', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->putJson('/api/users/'.$user->id, [
        'first_name' => 'Updated',
        'is_admin' => true,
    ])->assertUnprocessable();

    $this->putJson('/api/users/'.$user->id, [
        'first_name' => 'Updated',
        'last_name' => $user->last_name,
        'email' => $user->email,
    ])->assertOk()->assertJsonPath('data.first_name', 'Updated');

    $this->putJson('/api/users/'.User::factory()->create()->id, [
        'first_name' => 'No',
    ])->assertForbidden();
});

test('administrators can edit another users account and role', function () {
    $admin = User::factory()->create(['is_admin' => true]);
    $advisor = User::factory()->create();

    $this->actingAs($admin)->putJson('/api/users/'.$advisor->id, [
        'first_name' => 'Managed',
        'is_admin' => true,
    ])->assertOk()->assertJsonPath('data.is_admin', true);
});

test('the final administrator cannot remove their own administrator access', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $this->actingAs($admin)->putJson('/api/users/'.$admin->id, [
        'is_admin' => false,
    ])->assertUnprocessable()->assertJsonPath('message', 'The last administrator account cannot be demoted.');
});
