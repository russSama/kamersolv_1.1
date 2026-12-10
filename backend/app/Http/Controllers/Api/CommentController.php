<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Problem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, Problem $problem): JsonResponse
    {
        $data = $request->validate([
            'content' => ['required', 'string', 'max:300'],
        ]);

        // Le commentaire est toujours rattaché à l'utilisateur authentifié.
        $comment = $problem->comments()->create([
            'user_id' => $request->user()->id,
            'content' => $data['content'],
        ])->load('user');

        return response()->json(['data' => $comment], 201);
    }
}
