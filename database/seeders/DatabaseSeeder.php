<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Temporarily disable foreign key constraints
        Schema::disableForeignKeyConstraints();
        
        // Call the roles and permissions seeder first to set up roles and demo users
        $this->call(RolesAndPermissionsSeeder::class);
        
        // Seed sample faults
        $this->call(FaultSeeder::class);
        
        // Re-enable foreign key constraints
        Schema::enableForeignKeyConstraints();
    }
}