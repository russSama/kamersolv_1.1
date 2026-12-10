<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommunityApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_member_can_register_and_use_their_bearer_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Amina Test',
            'email' => 'AMINA@example.com',
            'password' => 'safe-password-123',
            'device_name' => 'android-test',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'amina@example.com')
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);

        $this->assertDatabaseHas('users', ['email' => 'amina@example.com']);
        $this->assertNotSame('safe-password-123', User::firstOrFail()->password);

        $this->withToken($response->json('token'))
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'amina@example.com');
    }

    public function test_a_member_can_create_a_problem_and_set_a_reaction_idempotently(): void
    {
        $user = User::factory()->create();

        $created = $this->actingAs($user)->postJson('/api/problems', [
            'title' => 'Coupure d’eau',
            'category' => 'Eau',
            'city' => 'Douala',
            'neighborhood' => 'Bonabéri',
            'description' => 'Pas d’eau depuis ce matin.',
            'initial_solution' => 'Contacter le service local.',
        ]);

        $created->assertCreated()
            ->assertJsonPath('data.city', 'Douala')
            ->assertJsonMissingPath('data.user.email');
        $problemId = $created->json('data.id');

        $reaction = [
            'type' => 'me_too',
            'active' => true,
        ];

        $this->actingAs($user)->putJson("/api/problems/{$problemId}/reactions", $reaction)->assertOk();
        $this->actingAs($user)->putJson("/api/problems/{$problemId}/reactions", $reaction)->assertOk();

        $this->assertDatabaseCount('problems', 1);
        $this->assertDatabaseCount('reactions', 1);
        $token = $user->createToken('test-device')->plainTextToken;
        $this->withToken($token)->getJson('/api/problems')
            ->assertOk()
            ->assertJsonPath('data.0.me_too_active', true);

        $this->actingAs($user)->putJson("/api/problems/{$problemId}/reactions", [
            'type' => 'me_too',
            'active' => false,
        ])->assertOk();

        $this->assertDatabaseCount('reactions', 0);
    }

    public function test_a_member_can_add_community_content_and_report_a_problem_once(): void
    {
        $user = User::factory()->create();
        $problem = \App\Models\Problem::create([
            'user_id' => $user->id,
            'title' => 'Route endommagée',
            'category' => 'Route',
            'city' => 'Douala',
        ]);

        $this->actingAs($user)->postJson("/api/problems/{$problem->id}/solutions", [
            'content' => 'Signaler le nid-de-poule à la mairie.',
        ])->assertCreated();

        $this->actingAs($user)->postJson("/api/problems/{$problem->id}/comments", [
            'content' => 'Le problème existe depuis une semaine.',
        ])->assertCreated();

        $reportUrl = "/api/problems/{$problem->id}/reports";
        $this->actingAs($user)->postJson($reportUrl)->assertCreated();
        $this->actingAs($user)->postJson($reportUrl)->assertOk()
            ->assertJsonPath('already_reported', true);

        $this->actingAs($user)->patchJson("/api/problems/{$problem->id}/resolve", [
            'result' => 'La route a été réparée.',
        ])->assertOk()->assertJsonPath('data.resolution_result', 'La route a été réparée.');

        $this->assertDatabaseCount('solutions', 1);
        $this->assertDatabaseCount('comments', 1);
        $this->assertDatabaseCount('abuse_reports', 1);
    }

    public function test_problem_reading_is_public_but_creation_requires_authentication(): void
    {
        $this->getJson('/api/problems')->assertOk();

        $this->postJson('/api/problems', [
            'title' => 'Problème sans compte',
            'category' => 'Eau',
            'city' => 'Douala',
        ])->assertUnauthorized();
    }

    public function test_the_local_vite_origin_is_allowed_for_api_requests(): void
    {
        $this->call('OPTIONS', '/api/problems', [], [], [], [
            'HTTP_ORIGIN' => 'http://localhost:5173',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
        ])->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }
}
