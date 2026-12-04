<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategoryImageSeeder extends Seeder
{
    public function run(): void
    {
        $images = [
            'laptops'            => ['category-images/laptops.jpg',           'Laptops'],
            'desktops'           => ['category-images/desktops.jpg',          'Desktops'],
            'components'         => ['category-images/components.jpg',        'Components'],
            'servers-networking' => ['category-images/servers-networking.jpg','Servers & Networking'],
            'accessories'        => ['category-images/accessories.jpg',       'Accessories'],
            'printers'           => ['category-images/printers.jpg',          'Printers'],
        ];

        foreach ($images as $slug => [$path, $alt]) {
            Category::where('slug', $slug)->update([
                'image_path' => $path,
                'image_alt'  => $alt,
            ]);
        }

        $this->command->info('Category images seeded: ' . count($images));
    }
}