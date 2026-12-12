<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_category_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('type', ['service', 'product'])->default('service');
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->json('semantic_keywords');
            $table->json('trigger_conditions');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'service_category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
