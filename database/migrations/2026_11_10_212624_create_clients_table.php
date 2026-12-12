
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();

            $table->string('client_name');
            $table->string('company_name')->nullable();

            $table->foreignId('industry_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->longText('profile_notes')->nullable();

            $table->string('pipeline_stage')
                ->default('Prospect');

            $table->timestamps();
            $table->softDeletes();

            $table->index('pipeline_stage');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
