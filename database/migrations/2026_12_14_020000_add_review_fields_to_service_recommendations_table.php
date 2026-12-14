<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_recommendations', function (Blueprint $table) {
            $table->timestamp('follow_up_at')->nullable()->after('status');
            $table->timestamp('reviewed_at')->nullable()->after('follow_up_at');
            $table->foreignId('reviewed_by')->nullable()->after('reviewed_at')->constrained('users')->nullOnDelete();
            $table->text('review_notes')->nullable()->after('reviewed_by');
            $table->index(['client_id', 'status', 'follow_up_at']);
        });
    }

    public function down(): void
    {
        Schema::table('service_recommendations', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status', 'follow_up_at']);
            $table->dropConstrainedForeignId('reviewed_by');
            $table->dropColumn(['follow_up_at', 'reviewed_at', 'review_notes']);
        });
    }
};
