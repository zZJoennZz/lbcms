<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Industry;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Validation\\Rule;

class IndustryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $industries = Industry::query()
            ->when($request->boolean('active_only', true), fn ($query) => $query->where('is_active', true))
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->trim()->toString();

                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $industries]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $industry = Industry::query()->create($validated);

        return response()->json(['data' => $industry], 201);
    }

    public function update(Request $request, Industry $industry): JsonResponse
    {
        $validated = $request->validate($this->rules($industry));

        $industry->update($validated);

        return response()->json(['data' => $industry->refresh()]);
    }

    public function destroy(Industry $industry): JsonResponse
    {
        if ($industry->clients()->exists()) {
            return response()->json([
                'message' => 'This industry is assigned to clients. Deactivate it instead to preserve client records.',
            ], 409);
        }

        $industry->delete();

        return response()->json(['message' => 'Industry deleted.']);
    }

    private function rules(?Industry $industry = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('industries', 'name')->ignore($industry)],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('industries', 'slug')->ignore($industry)],
            'code' => ['nullable', 'string', 'max:20', Rule::unique('industries', 'code')->ignore($industry)],
            'description' => ['nullable', 'string', 'max:10000'],
            'icon' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:20'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
        ];
    }
}
