<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Resources\\ClientResource;
use App\\Models\\Client;
use Illuminate\\Http\\Request;
use Illuminate\\Http\\Resources\\Json\\AnonymousResourceCollection;
use Illuminate\\Http\\JsonResponse;

class PipelineController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max($request->integer('per_page', 100), 1), 100);

        $clients = Client::query()
            ->with('industry')
            ->orderByDesc('updated_at')
            ->paginate($perPage);

        return ClientResource::collection($clients);
    }

    public function history(Client $client): JsonResponse
    {
        $history = $client->pipelineStageHistories()
            ->with('changedBy:id,first_name,last_name')
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn ($entry) => [
                'id' => $entry->id,
                'from_stage' => $entry->from_stage,
                'to_stage' => $entry->to_stage,
                'changed_by' => $entry->changedBy ? trim($entry->changedBy->first_name.' '.$entry->changedBy->last_name) : 'System',
                'created_at' => $entry->created_at,
            ]);

        return response()->json(['data' => $history]);
    }
}
