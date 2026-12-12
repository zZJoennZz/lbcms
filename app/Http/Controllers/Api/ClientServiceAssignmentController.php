<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClientServiceAssignmentRequest;
use App\Models\Client;
use App\Models\ClientServiceAssignment;
use App\Models\Service;
use App\Models\ServiceRecommendation;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ClientServiceAssignmentController extends Controller
{
    public function index(Client $client): JsonResponse
    {
        return response()->json([
            'data' => $client->serviceAssignments()
                ->with('service.category')
                ->where('status', ClientServiceAssignment::STATUS_ACTIVE)
                ->latest('assigned_at')
                ->get(),
        ]);
    }

    public function store(StoreClientServiceAssignmentRequest $request, Client $client): JsonResponse
    {
        $service = Service::query()
            ->whereKey($request->integer('service_id'))
            ->where('is_active', true)
            ->firstOrFail();

        $existing = $client->serviceAssignments()
            ->where('service_id', $service->id)
            ->where('status', ClientServiceAssignment::STATUS_ACTIVE)
            ->exists();

        if ($existing) {
            return response()->json(['message' => 'This service or product is already assigned to this client.'], 409);
        }

        $assignment = $client->serviceAssignments()->create([
            'service_id' => $service->id,
            'source' => ClientServiceAssignment::SOURCE_MANUAL,
            'status' => ClientServiceAssignment::STATUS_ACTIVE,
            'notes' => $request->validated('notes'),
            'assigned_at' => now(),
        ]);

        return response()->json([
            'data' => $assignment->load('service.category'),
        ], 201);
    }

    public function acceptRecommendation(Client $client, ServiceRecommendation $recommendation): JsonResponse
    {
        abort_unless($recommendation->client_id === $client->id, 404);

        if ($recommendation->status !== ServiceRecommendation::STATUS_SUGGESTED) {
            return response()->json(['message' => 'This recommendation is no longer available.'], 409);
        }

        $service = Service::query()
            ->whereKey($recommendation->service_id)
            ->where('is_active', true)
            ->first();

        if (! $service) {
            return response()->json(['message' => 'This catalog item is no longer active.'], 409);
        }

        $assignment = DB::transaction(function () use ($client, $recommendation, $service) {
            $existing = $client->serviceAssignments()
                ->where('service_id', $service->id)
                ->where('status', ClientServiceAssignment::STATUS_ACTIVE)
                ->first();

            if ($existing) {
                $recommendation->update(['status' => ServiceRecommendation::STATUS_ACCEPTED]);

                return $existing;
            }

            $assignment = $client->serviceAssignments()->create([
                'service_id' => $service->id,
                'service_recommendation_id' => $recommendation->id,
                'source' => ClientServiceAssignment::SOURCE_AI,
                'status' => ClientServiceAssignment::STATUS_ACTIVE,
                'notes' => $recommendation->reason,
                'assigned_at' => now(),
            ]);

            $recommendation->update(['status' => ServiceRecommendation::STATUS_ACCEPTED]);

            return $assignment;
        });

        return response()->json(['data' => $assignment->load('service.category')], 201);
    }

    public function destroy(Client $client, ClientServiceAssignment $assignment): JsonResponse
    {
        abort_unless($assignment->client_id === $client->id, 404);

        $assignment->update(['status' => ClientServiceAssignment::STATUS_CANCELLED]);

        return response()->json(['message' => 'Client service assignment removed.']);
    }
}
