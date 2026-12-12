<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_recommendations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->uuid('generation_id')->index();
            $table->decimal('relevance_score', 5, 2);
            $table->text('reason');
            $table->json('matched_triggers');
            $table->string('status', 20)->default('suggested');
            $table->timestamps();

            $table->index(['client_id', 'generation_id']);
            $table->index(['client_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_recommendations');
    }
};
