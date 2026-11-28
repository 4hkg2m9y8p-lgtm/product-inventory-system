<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->text('description')->nullable();
            $table->string('unit', 20)->default('pcs');
            $table->decimal('cost_price', 10, 2)->nullable();
            $table->date('expiry_date')->nullable()->index();
            // Optional, but no two products may share one (like SKU).
            $table->string('barcode', 64)->nullable()->unique();
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropUnique(['barcode']);
            $table->dropIndex(['expiry_date']);
            $table->dropColumn(['description', 'unit', 'cost_price', 'expiry_date', 'barcode']);
        });
    }
};
