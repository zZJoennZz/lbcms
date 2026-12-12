<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use App\Http\Controllers\Api\ClientProfileInsightController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
Route::put('clients/{client}/profile-insight', [ClientProfileInsightController::class, 'update']);
Route::apiResource('clients', ClientController::class);
