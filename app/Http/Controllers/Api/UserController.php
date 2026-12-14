<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        abort_unless(request()->user()->is_admin, 403);

        return response()->json([
            'data' => User::query()->select('id', 'first_name', 'last_name', 'email', 'is_admin', 'created_at')->orderBy('last_name')->get(),
        ]);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create([
            ...$request->safe()->except(['password', 'password_confirmation']),
            'password' => Hash::make($request->validated('password')),
            'is_admin' => $request->boolean('is_admin'),
        ]);

        return response()->json([
            'data' => $user->only(['id', 'first_name', 'last_name', 'email', 'is_admin']),
        ], 201);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $data = $request->safe()->except(['password', 'password_confirmation']);

        if ($user->is_admin && array_key_exists('is_admin', $data) && ! $data['is_admin'] && User::query()->where('is_admin', true)->count() === 1) {
            return response()->json(['message' => 'The last administrator account cannot be demoted.'], 422);
        }

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->validated('password'));
        }

        $user->update($data);

        return response()->json([
            'data' => $user->only(['id', 'first_name', 'last_name', 'email', 'is_admin']),
        ]);
    }
}
