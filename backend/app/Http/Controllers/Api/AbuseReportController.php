<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AbuseReport;
use App\Models\Problem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AbuseReportController extends Controller
{
    public function store(Request $request, Problem $problem): JsonResponse
    {
        $data = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        // Un signalement répété par le même membre ne crée pas de doublon.
        $report = AbuseReport::firstOrCreate(
            ['problem_id' => $problem->id, 'user_id' => $request->user()->id],
            ['reason' => $data['reason'] ?? null],
        );

        return response()->json([
            'message' => 'Signalement enregistré.',
            'already_reported' => ! $report->wasRecentlyCreated,
        ], $report->wasRecentlyCreated ? 201 : 200);
    }
}
