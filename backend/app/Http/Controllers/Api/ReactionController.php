<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Problem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReactionController extends Controller
{
    public function update(Request $request, Problem $problem): JsonResponse
    {
        // Le client envoie l'état souhaité ; répéter la requête ne double donc pas le vote.
        $data = $request->validate([
            'type' => ['required', 'in:me_too,support'],
            'active' => ['required', 'boolean'],
        ]);

        $reaction = $problem->reactions()
            ->where('user_id', $request->user()->id)
            ->where('type', $data['type']);

        if ($data['active']) {
            $reaction->firstOrCreate([
                'user_id' => $request->user()->id,
                'type' => $data['type'],
            ]);
        } else {
            $reaction->delete();
        }

        $count = $problem->reactions()->where('type', $data['type'])->count();

        return response()->json([
            'type' => $data['type'],
            'active' => $data['active'],
            'count' => $count,
        ]);
    }
}
