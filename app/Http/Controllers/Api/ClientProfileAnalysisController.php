<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AnalyzeClientProfileRequest;
use App\Services\ClientProfileAnalyzer;
use Illuminate\Http\JsonResponse;
use Throwable;

class ClientProfileAnalysisController extends Controller
{
    public function __invoke(
        AnalyzeClientProfileRequest $request,
        ClientProfileAnalyzer $analyzer
    ): JsonResponse {
        try {
            $insights = $analyzer->analyze($request->validated('notes'));

            return response()->json([
                'data' => $insights,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Unable to analyze the client notes right now. Please try again.',
            ], 502);
        }
    }
}
