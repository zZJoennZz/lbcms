<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);\nRoute::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
Route::apiResource('clients', ClientController::class);
