<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewServiceOpportunityRequest;
use App\Models\Client;
use App\Models\ClientServiceAssignment;
use App\Models\ServiceRecommendation;
use App\Services\ServiceRecommendationGenerator;
use Illuminate\Http\JsonResponse;
use Throwable;

class ClientServiceRecommendationController extends Controller
{
    public function index(Client $client): JsonResponse
    {
        $recommendations = $client->serviceRecommendations()
            ->with('service.category')
            ->whereIn('status', [
                ServiceRecommendation::STATUS_SUGGESTED,
                ServiceRecommendation::STATUS_ACCEPTED,
                ServiceRecommendation::STATUS_DECLINED,
            ])
            ->latest()
            ->get();

        return response()->json(['data' => $recommendations]);
    }

    public function gapAnalysis(Client $client): JsonResponse
    {
        $assignments = $client->serviceAssignments()
            ->with('service.category')
            ->where('status', ClientServiceAssignment::STATUS_ACTIVE)
            ->latest('assigned_at')
            ->get();

        $assignedServiceIds = $assignments->pluck('service_id');

        $opportunities = $client->serviceRecommendations()
            ->with(['service.category', 'reviewer:id,first_name,last_name'])
            ->whereIn('status', [
                ServiceRecommendation::STATUS_SUGGESTED,
                ServiceRecommendation::STATUS_DECLINED,
            ])
            ->when($assignedServiceIds->isNotEmpty(), function ($query) use ($assignedServiceIds) {
                $query->whereNotIn('service_id', $assignedServiceIds);
            })
            ->latest()
            ->get();

        return response()->json([
            'data' => [
                'actual' => $assignments,
                'opportunities' => $opportunities,
                'summary' => [
                    'assigned' => $assignments->count(),
                    'open' => $opportunities->where('status', ServiceRecommendation::STATUS_SUGGESTED)->count(),
                    'declined' => $opportunities->where('status', ServiceRecommendation::STATUS_DECLINED)->count(),
                ],
            ],
        ]);
    }

    public function review(ReviewServiceOpportunityRequest $request, Client $client, ServiceRecommendation $recommendation): JsonResponse
    {
        abort_unless($recommendation->client_id === $client->id, 404);

        if (! in_array($recommendation->status, [
            ServiceRecommendation::STATUS_SUGGESTED,
            ServiceRecommendation::STATUS_DECLINED,
        ], true)) {
            return response()->json(['message' => 'This opportunity can no longer be reviewed.'], 409);
        }

        $alreadyAssigned = $client->serviceAssignments()
            ->where('service_id', $recommendation->service_id)
            ->where('status', ClientServiceAssignment::STATUS_ACTIVE)
            ->exists();

        if ($alreadyAssigned) {
            return response()->json(['message' => 'This service is already assigned to the client.'], 409);
        }

        $validated = $request->validated();

        $recommendation->update([
            ...$validated,
            'follow_up_at' => $validated['follow_up_at'] ?? null,
            'review_notes' => $validated['review_notes'] ?? null,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => $recommendation->fresh()->load(['service.category', 'reviewer:id,first_name,last_name']),
        ]);
    }

    public function generate(Client $client, ServiceRecommendationGenerator $generator): JsonResponse
    {
        try {
            $result = $generator->generate($client);
            $generationId = $result['generation_id'];

            $client->serviceRecommendations()
                ->where('status', ServiceRecommendation::STATUS_SUGGESTED)
                ->update(['status' => ServiceRecommendation::STATUS_DISMISSED]);

            foreach ($result['recommendations'] as $recommendation) {
                $client->serviceRecommendations()->create([
                    ...$recommendation,
                    'generation_id' => $generationId,
                    'status' => ServiceRecommendation::STATUS_SUGGESTED,
                ]);
            }

            return response()->json([
                'data' => $client->serviceRecommendations()
                    ->with('service.category')
                    ->where('generation_id', $generationId)
                    ->orderByDesc('relevance_score')
                    ->get(),
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Unable to generate service recommendations at this time.',
            ], 502);
        }
    }
}
