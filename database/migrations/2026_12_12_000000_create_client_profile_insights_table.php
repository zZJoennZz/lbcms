<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('client_profile_insights', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('industry')->nullable();
            $table->json('company_size_indicators');
            $table->json('pain_points');
            $table->text('executive_snapshot');
            $table->string('sentiment', 50);
            $table->char('source_notes_hash', 64);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('client_profile_insights');
    }
};
