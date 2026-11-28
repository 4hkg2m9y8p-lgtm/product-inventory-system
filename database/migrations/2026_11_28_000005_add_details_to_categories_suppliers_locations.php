<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->text('description')->nullable();
        });

        Schema::table('suppliers', function (Blueprint $table) {
            $table->text('notes')->nullable();
        });

        Schema::table('locations', function (Blueprint $table) {
            // Short shelf label like "A-01". Unique among active locations
            // (checked in LocationController), so a deleted code can be reused.
            $table->string('code', 20)->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::table('locations', function (Blueprint $table) {
            $table->dropIndex(['code']);
            $table->dropColumn('code');
        });

        Schema::table('suppliers', function (Blueprint $table) {
            $table->dropColumn('notes');
        });

        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('description');
        });
    }
};
