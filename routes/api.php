<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use App\Http\Controllers\Api\ClientProfileInsightController;
use App\Http\Controllers\Api\ClientServiceRecommendationController;
use App\Http\Controllers\Api\ClientServiceAssignmentController;
use App\Http\Controllers\Api\ServiceCatalogController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
Route::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
Route::get('services', [ServiceCatalogController::class, 'index']);
Route::get('service-categories', [ServiceCatalogController::class, 'categories']);
Route::post('services', [ServiceCatalogController::class, 'store']);
Route::put('services/{service}', [ServiceCatalogController::class, 'update']);
Route::delete('services/{service}', [ServiceCatalogController::class, 'destroy']);
Route::get('clients/{client}/service-recommendations', [ClientServiceRecommendationController::class, 'index']);
Route::post('clients/{client}/service-recommendations/generate', [ClientServiceRecommendationController::class, 'generate']);
Route::get('clients/{client}/service-assignments', [ClientServiceAssignmentController::class, 'index']);
Route::post('clients/{client}/service-assignments', [ClientServiceAssignmentController::class, 'store']);
Route::post('clients/{client}/service-recommendations/{recommendation}/accept', [ClientServiceAssignmentController::class, 'acceptRecommendation']);
Route::delete('clients/{client}/service-assignments/{assignment}', [ClientServiceAssignmentController::class, 'destroy']);
Route::apiResource('clients', ClientController::class);
