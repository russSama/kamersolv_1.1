<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        // Une adresse est enregistrée en minuscules pour éviter les doublons de casse.
        $request->merge(['email' => Str::lower((string) $request->input('email'))]);

        // Laravel valide les données avant toute écriture en base.
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:191', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        // Le framework chiffre le mot de passe via le cast "hashed" du modèle User.
        $user = User::create([
            'name' => $data['name'],
            'email' => Str::lower($data['email']),
            'password' => $data['password'],
        ]);

        return response()->json([
            'user' => $user,
            'token' => $user->createToken($data['device_name'] ?? 'mobile-app')->plainTextToken,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        // La même normalisation permet de se connecter sans respecter la casse du courriel.
        $request->merge(['email' => Str::lower((string) $request->input('email'))]);

        // Une réponse identique évite de révéler si une adresse email existe.
        $data = $request->validate([
            'email' => ['required', 'email', 'max:191'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Identifiants incorrects.'], 422);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken($data['device_name'] ?? 'mobile-app')->plainTextToken,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request): JsonResponse
    {
        // Seul le jeton de cet appareil est révoqué ; les autres connexions restent actives.
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }
}
