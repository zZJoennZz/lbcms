<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceCatalogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $services = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->whereHas('category', fn ($query) => $query->where('is_active', true))
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->trim()->toString();

                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->get()
            ->map(fn (Service $service): array => [
                'id' => $service->id,
                'type' => $service->type,
                'name' => $service->name,
                'slug' => $service->slug,
                'description' => $service->description,
                'semantic_keywords' => $service->semantic_keywords,
                'trigger_conditions' => $service->trigger_conditions,
                'category' => $service->category?->only(['id', 'name', 'slug']),
            ]);

        return response()->json(['data' => $services]);
    }
}
