<?php

// use Illuminate\Database\Migrations\Migration;
// use Illuminate\Database\Schema\Blueprint;
// use Illuminate\Support\Facades\Schema;

// return new class extends Migration
// {
//     /**
//      * Run the migrations.
//      */
//     public function up(): void
//     {
//         Schema::table('brands', function (Blueprint $table) {
//             $table->text('description')->nullable()->after('name');
//             $table->boolean('show_in_nav')->default(false)->after('is_active');
//             $table->boolean('is_featured')->default(false)->after('show_in_nav');
//             $table->string('banner_image_path', 500)->nullable()->after('image_path');

//             $table->index(['show_in_nav', 'is_active']);
//             $table->index(['is_featured', 'is_active']);
//         });
//     }

//     /**
//      * Reverse the migrations.
//      */
//     public function down(): void
//     {
//         Schema::table('brands', function (Blueprint $table) {
//               $table->dropIndex(['show_in_nav', 'is_active']);
//             $table->dropIndex(['is_featured', 'is_active']);

//             $table->dropColumn([
//                 'description',
//                 'show_in_nav',
//                 'is_featured',
//                 'banner_image_path'
//             ]);
//         });
//     }
// };

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('brands', function (Blueprint $table) {
            if (! Schema::hasColumn('brands', 'description')) {
                $table->text('description')->nullable()->after('name');
            }
            if (! Schema::hasColumn('brands', 'show_in_nav')) {
                $table->boolean('show_in_nav')->default(false)->after('is_active');
            }
            if (! Schema::hasColumn('brands', 'is_featured')) {
                $table->boolean('is_featured')->default(false)->after('show_in_nav');
            }
            if (! Schema::hasColumn('brands', 'banner_image_path')) {
                $table->string('banner_image_path', 500)->nullable()->after('logo_path');
            }
        });

        $this->addIndexIfMissing('brands', ['show_in_nav', 'is_active'], 'brands_show_in_nav_is_active_index');
        $this->addIndexIfMissing('brands', ['is_featured', 'is_active'], 'brands_is_featured_is_active_index');
    }

    public function down(): void
    {
        Schema::table('brands', function (Blueprint $table) {
            $table->dropIndex('brands_show_in_nav_is_active_index');
            $table->dropIndex('brands_is_featured_is_active_index');
            $table->dropColumn(['show_in_nav', 'is_featured', 'banner_image_path']);
            // description already existed before this migration — leave it.
        });
    }

    private function addIndexIfMissing(string $table, array $columns, string $index): void
    {
        $actual = DB::getTablePrefix() . $table;
        $exists = DB::selectOne(
            'select count(*) as c from information_schema.statistics where table_schema = database() and table_name = ? and index_name = ?',
            [$actual, $index]
        )->c;

        if (! $exists) {
            Schema::table($table, fn (Blueprint $t) => $t->index($columns, $index));
        }
    }
};
