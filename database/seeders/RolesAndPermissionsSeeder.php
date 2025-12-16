<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions
        Permission::create(['name' => 'create fault']);
        Permission::create(['name' => 'view faults']);
        Permission::create(['name' => 'edit fault']);
        Permission::create(['name' => 'delete fault']);
        Permission::create(['name' => 'update fault status']);
        Permission::create(['name' => 'view analytics']);
        Permission::create(['name' => 'manage users']);

        // Create roles and assign permissions
        $userRole = Role::create(['name' => 'user']);
        $userRole->givePermissionTo([
            'create fault',
            'view faults',
        ]);

        $technicianRole = Role::create(['name' => 'technician']);
        $technicianRole->givePermissionTo([
            'create fault',
            'view faults',
            'edit fault',
            'update fault status',
        ]);

        $adminRole = Role::create(['name' => 'admin']);
        $adminRole->givePermissionTo(Permission::all());

        // Create a demo admin user
        $admin = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
        ]);
        $admin->assignRole('admin');

        // Create a demo technician user
        $technician = User::factory()->create([
            'name' => 'Technician User',
            'email' => 'technician@example.com',
            'password' => bcrypt('password'),
        ]);
        $technician->assignRole('technician');

        // Create a demo regular user
        $user = User::factory()->create([
            'name' => 'Regular User',
            'email' => 'user@example.com',
            'password' => bcrypt('password'),
        ]);
        $user->assignRole('user');
    }
}