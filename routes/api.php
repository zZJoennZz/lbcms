<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use App\Http\Controllers\Api\ClientProfileInsightController;
use App\Http\Controllers\Api\ClientServiceRecommendationController;
use App\Http\Controllers\Api\ClientServiceAssignmentController;
use App\Http\Controllers\Api\IndustryController;
use App\Http\Controllers\Api\PipelineController;
use App\Http\Controllers\Api\ServiceCatalogController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function (): void {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');

    Route::middleware('auth')->group(function (): void {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'user']);

        Route::get('users', [UserController::class, 'index']);
        Route::post('users', [UserController::class, 'store']);
        Route::put('users/{user}', [UserController::class, 'update']);

        Route::get('pipeline', [PipelineController::class, 'index']);
        Route::get('clients/{client}/pipeline-history', [PipelineController::class, 'history']);
        Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
        Route::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
        Route::get('industries', [IndustryController::class, 'index']);
        Route::post('industries', [IndustryController::class, 'store']);
        Route::put('industries/{industry}', [IndustryController::class, 'update']);
        Route::delete('industries/{industry}', [IndustryController::class, 'destroy']);

        Route::get('services', [ServiceCatalogController::class, 'index']);
        Route::get('service-categories', [ServiceCatalogController::class, 'categories']);
        Route::post('services', [ServiceCatalogController::class, 'store']);
        Route::put('services/{service}', [ServiceCatalogController::class, 'update']);
        Route::delete('services/{service}', [ServiceCatalogController::class, 'destroy']);
        Route::get('clients/{client}/service-recommendations', [ClientServiceRecommendationController::class, 'index']);
        Route::get('clients/{client}/gap-analysis', [ClientServiceRecommendationController::class, 'gapAnalysis']);
        Route::put('clients/{client}/service-recommendations/{recommendation}/review', [ClientServiceRecommendationController::class, 'review']);
        Route::post('clients/{client}/service-recommendations/generate', [ClientServiceRecommendationController::class, 'generate']);
        Route::get('clients/{client}/service-assignments', [ClientServiceAssignmentController::class, 'index']);
        Route::post('clients/{client}/service-assignments', [ClientServiceAssignmentController::class, 'store']);
        Route::post('clients/{client}/service-recommendations/{recommendation}/accept', [ClientServiceAssignmentController::class, 'acceptRecommendation']);
        Route::delete('clients/{client}/service-assignments/{assignment}', [ClientServiceAssignmentController::class, 'destroy']);
        Route::apiResource('clients', ClientController::class);
    });
});
