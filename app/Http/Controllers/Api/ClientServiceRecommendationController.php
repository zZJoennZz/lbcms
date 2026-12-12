<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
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
            ])
            ->latest()
            ->get();

        return response()->json(['data' => $recommendations]);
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
