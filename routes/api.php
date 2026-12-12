<?php

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientProfileAnalysisController;
use Illuminate\Support\Facades\Route;

Route::post('clients/analyze-profile', ClientProfileAnalysisController::class);
Route::apiResource('clients', ClientController::class);
