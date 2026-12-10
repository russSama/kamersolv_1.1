<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Un problème appartient à un membre ; les réponses restent séparées pour les requêtes.
        Schema::create('problems', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 100);
            $table->string('category', 80);
            $table->string('city', 100)->index();
            $table->string('neighborhood', 80)->nullable();
            $table->text('description')->nullable();
            $table->string('photo_path')->nullable();
            $table->text('initial_solution')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->text('resolution_result')->nullable();
            $table->timestamps();
            $table->index(['category', 'resolved_at']);
        });

        // Chaque solution est liée à son auteur et au problème concerné.
        Schema::create('solutions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('content');
            $table->timestamps();
        });

        // Les commentaires sont conservés indépendamment des solutions.
        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('content', 300);
            $table->timestamps();
        });

        // Une contrainte unique empêche un membre de voter deux fois du même type.
        Schema::create('reactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->unique(['problem_id', 'user_id', 'type']);
            $table->index(['problem_id', 'type']);
        });

        // Un seul signalement par membre et par problème évite les doublons accidentels.
        Schema::create('abuse_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('reason', 500)->nullable();
            $table->timestamps();
            $table->unique(['problem_id', 'user_id']);
        });
    }

    public function down(): void
    {
        // On supprime dans l'ordre inverse pour respecter les clés étrangères.
        Schema::dropIfExists('abuse_reports');
        Schema::dropIfExists('reactions');
        Schema::dropIfExists('comments');
        Schema::dropIfExists('solutions');
        Schema::dropIfExists('problems');
    }
};
