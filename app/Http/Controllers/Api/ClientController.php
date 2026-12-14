<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ClientController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Client::query()->with(['industry', 'profileInsight'])->latest();

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();

            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('client_name', 'like', "%{$search}%")
                    ->orWhere('company_name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('pipeline_stage')) {
            $query->where('pipeline_stage', $request->string('pipeline_stage')->toString());
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return ClientResource::collection($query->paginate($perPage));
    }

    public function store(StoreClientRequest $request): JsonResponse
    {
        $client = DB::transaction(function () use ($request): Client {
            $client = Client::query()->create($request->validated());

            $client->pipelineStageHistories()->create([
                'changed_by' => $request->user()->id,
                'from_stage' => null,
                'to_stage' => $client->pipeline_stage,
            ]);

            return $client;
        });

        $client->load(['industry', 'profileInsight']);

        return (new ClientResource($client))->response()->setStatusCode(201);
    }

    public function show(Client $client): ClientResource
    {
        return new ClientResource($client->load(['industry', 'profileInsight']));
    }

    public function update(UpdateClientRequest $request, Client $client): ClientResource
    {
        DB::transaction(function () use ($request, $client): void {
            $previousStage = $client->pipeline_stage;
            $client->update($request->validated());

            if ($previousStage !== $client->pipeline_stage) {
                $client->pipelineStageHistories()->create([
                    'changed_by' => $request->user()->id,
                    'from_stage' => $previousStage,
                    'to_stage' => $client->pipeline_stage,
                ]);
            }
        });

        return new ClientResource($client->refresh()->load(['industry', 'profileInsight']));
    }

    public function destroy(Client $client): Response
    {
        $client->delete();

        return response()->noContent();
    }
}
