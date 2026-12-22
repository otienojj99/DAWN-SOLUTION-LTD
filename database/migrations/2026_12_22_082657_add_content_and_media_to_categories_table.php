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
            if (! Schema::hasColumn('categories', 'image_path')) {
                $table->string('image_path')->nullable()->after('is_active');
            }
            if (! Schema::hasColumn('categories', 'image_alt')) {
                $table->string('image_alt', 200)->nullable()->after('image_path');
            }
            if (! Schema::hasColumn('categories', 'banner_image_path')) {
                $table->string('banner_image_path', 500)->nullable()->after('image_alt');
            }
            if (! Schema::hasColumn('categories', 'description')) {
                $table->text('description')->nullable()->after('banner_image_path');
            }
            if (! Schema::hasColumn('categories', 'show_in_nav')) {
                $table->boolean('show_in_nav')->default(true)->after('description');
            }
            if (! Schema::hasColumn('categories', 'is_featured')) {
                $table->boolean('is_featured')->default(false)->after('show_in_nav');
            }
    
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
             $table->dropColumn([
                'image_path', 'image_alt', 'banner_image_path',
                'description', 'show_in_nav', 'is_featured',
            ]);
        });
    }
};
