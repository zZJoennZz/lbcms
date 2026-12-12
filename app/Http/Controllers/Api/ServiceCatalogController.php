<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateServiceRequest;
use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceCatalogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $services = Service::query()
            ->with('category')
            ->when(
                ! $request->has('active_only') || $request->boolean('active_only'),
                fn ($query) => $query->where('is_active', true),
            )
            ->when($request->filled('type'), fn ($query) => $query->where('type', $request->string('type')->toString()))
            ->when($request->filled('category_id'), fn ($query) => $query->where('service_category_id', $request->integer('category_id')))
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->trim()->toString();

                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $services]);
    }

    public function categories(): JsonResponse
    {
        return response()->json([
            'data' => ServiceCategory::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'description']),
        ]);
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $service = Service::query()->create($request->validated());

        return response()->json(['data' => $service->load('category')], 201);
    }

    public function update(UpdateServiceRequest $request, Service $service): JsonResponse
    {
        $service->update($request->validated());

        return response()->json(['data' => $service->refresh()->load('category')]);
    }

    public function destroy(Service $service): JsonResponse
    {
        if ($service->clientAssignments()->exists() || $service->recommendations()->exists()) {
            return response()->json([
                'message' => 'This catalog item has client assignment or recommendation history and cannot be deleted. Deactivate it instead.',
            ], 409);
        }

        $service->delete();

        return response()->json(['message' => 'Catalog item deleted.']);
    }
}
