<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Problem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SolutionController extends Controller
{
    public function store(Request $request, Problem $problem): JsonResponse
    {
        $data = $request->validate([
            'content' => ['required', 'string', 'max:5000'],
        ]);

        // L'identité de l'auteur vient du jeton, jamais du corps envoyé par le mobile.
        $solution = $problem->solutions()->create([
            'user_id' => $request->user()->id,
            'content' => $data['content'],
        ])->load('user');

        return response()->json(['data' => $solution], 201);
    }
}
