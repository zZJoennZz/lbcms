<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use App\Http\Controllers\Api\ClientProfileInsightController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
Route::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
Route::get('services', [ServiceCatalogController::class, 'index']);\nRoute::get('clients/{client}/service-recommendations', [ClientServiceRecommendationController::class, 'index']);\nRoute::post('clients/{client}/service-recommendations/generate', [ClientServiceRecommendationController::class, 'generate']);\nRoute::apiResource('clients', ClientController::class);
