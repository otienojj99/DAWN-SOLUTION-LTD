<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // $table->string('country', 100)->nullable()->after('description');
            // $table->boolean('is_featured')->default(false)->after('is_active');
            // $table->string('banner_image_path', 500)->nullable()->after('logo_path');
            // $table->index(['is_featured', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // $table->dropIndex(['is_featured', 'is_active']);
            // $table->dropColumn([
            //     'country',
            //     'is_featured',
            //     'banner_image_path'
            // ]);
        });
    }
};
