<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Problem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ProblemController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Les filtres sont validés pour empêcher des requêtes trop lourdes ou mal formées.
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:100'],
            'city' => ['sometimes', 'string', 'max:100'],
            'category' => ['sometimes', 'string', 'max:80'],
            'resolved' => ['sometimes', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $userId = Auth::guard('sanctum')->id();
        $query = Problem::query()
            ->with('user:id,name')
            ->withCount([
                'solutions',
                'comments',
                'reactions as me_too_count' => fn (Builder $query) => $query->where('type', 'me_too'),
                'reactions as support_count' => fn (Builder $query) => $query->where('type', 'support'),
            ]);

        // Les lectures publiques indiquent aussi les réactions du membre connecté, si présent.
        if ($userId) {
            $query->withExists([
                'reactions as me_too_active' => fn (Builder $reaction) => $reaction->where('user_id', $userId)->where('type', 'me_too'),
                'reactions as support_active' => fn (Builder $reaction) => $reaction->where('user_id', $userId)->where('type', 'support'),
            ]);
        }

        $problems = $query
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $subquery) use ($search): void {
                    $subquery->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($filters['city'] ?? null, fn (Builder $query, string $city) => $query->where('city', $city))
            ->when($filters['category'] ?? null, fn (Builder $query, string $category) => $query->where('category', $category))
            ->when(array_key_exists('resolved', $filters), function (Builder $query) use ($filters): void {
                $filters['resolved']
                    ? $query->whereNotNull('resolved_at')
                    : $query->whereNull('resolved_at');
            })
            ->latest()
            ->paginate($filters['per_page'] ?? 15);

        return response()->json($problems);
    }

    public function show(Problem $problem): JsonResponse
    {
        $userId = Auth::guard('sanctum')->id();

        // Les relations sont chargées ensemble pour éviter une requête par réponse.
        $problem->load([
            'user:id,name',
            'solutions.user:id,name',
            'comments.user:id,name',
        ])->loadCount([
            'solutions',
            'comments',
            'reactions as me_too_count' => fn (Builder $query) => $query->where('type', 'me_too'),
            'reactions as support_count' => fn (Builder $query) => $query->where('type', 'support'),
        ]);

        if ($userId) {
            $problem->loadExists([
                'reactions as me_too_active' => fn (Builder $reaction) => $reaction->where('user_id', $userId)->where('type', 'me_too'),
                'reactions as support_active' => fn (Builder $reaction) => $reaction->where('user_id', $userId)->where('type', 'support'),
            ]);
        }

        return response()->json(['data' => $problem]);
    }

    public function store(Request $request): JsonResponse
    {
        // Les limites correspondent au formulaire actuel et une vraie image est exigée.
        $data = $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:80'],
            'city' => ['required', 'string', 'max:100'],
            'neighborhood' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:5000'],
            'initial_solution' => ['nullable', 'string', 'max:5000'],
            'photo' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:8192'],
        ]);

        // L'image va dans le disque public ; seule son adresse relative est gardée en base.
        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('problems', 'public');
        }
        unset($data['photo']);

        $problem = $request->user()->problems()->create($data)->load('user:id,name');

        return response()->json(['data' => $problem], 201);
    }

    public function resolve(Request $request, Problem $problem): JsonResponse
    {
        $data = $request->validate([
            'result' => ['required', 'string', 'max:500'],
        ]);

        // L'auteur et la date sont conservés avec le problème pour tracer la résolution.
        $problem->update([
            'resolved_at' => now(),
            'resolution_result' => $data['result'],
        ]);

        return response()->json(['data' => $problem->fresh('user:id,name')]);
    }
}
