<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use App\Http\Controllers\Api\ClientProfileInsightController;
use App\Http\Controllers\Api\ClientServiceRecommendationController;
use App\Http\Controllers\Api\ServiceCatalogController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
Route::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
Route::get('services', [ServiceCatalogController::class, 'index']);
Route::get('clients/{client}/service-recommendations', [ClientServiceRecommendationController::class, 'index']);
Route::post('clients/{client}/service-recommendations/generate', [ClientServiceRecommendationController::class, 'generate']);
Route::apiResource('clients', ClientController::class);
