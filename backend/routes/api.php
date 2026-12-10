<?php

use App\Http\Controllers\Api\AbuseReportController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\ProblemController;
use App\Http\Controllers\Api\ReactionController;
use App\Http\Controllers\Api\SolutionController;
use Illuminate\Support\Facades\Route;

// L'inscription et la connexion émettent des jetons personnels Sanctum.
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// La consultation reste publique ; chaque écriture exige un jeton Bearer valide.
Route::get('/problems', [ProblemController::class, 'index']);
Route::get('/problems/{problem}', [ProblemController::class, 'show']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/problems', [ProblemController::class, 'store']);
    Route::patch('/problems/{problem}/resolve', [ProblemController::class, 'resolve']);
    Route::post('/problems/{problem}/solutions', [SolutionController::class, 'store']);
    Route::post('/problems/{problem}/comments', [CommentController::class, 'store']);
    Route::put('/problems/{problem}/reactions', [ReactionController::class, 'update']);
    Route::post('/problems/{problem}/reports', [AbuseReportController::class, 'store']);
});
