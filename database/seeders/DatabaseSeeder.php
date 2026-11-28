<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * `php artisan db:seed` now loads the sample inventory data.
     * (The old "Test User" line was removed: it crashed on a second run
     * because the email already existed.)
     */
    public function run(): void
    {
        $this->call(SampleDataSeeder::class);
    }
}
