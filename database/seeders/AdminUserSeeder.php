<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email    = 'admin@dawnsolutions.co.ke';
        $password = 'Admin@2086!DawnM';   // CHANGE before running in production

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name'              => 'Dawn Admin',
                'password'          => Hash::make($password),
                'is_admin'          => true,
                'email_verified_at' => now(),
            ]
        );

        $this->command->info('Admin user ready:');
        $this->command->line("  Email:    {$email}");
        $this->command->line("  Password: {$password}");
        $this->command->line('  is_admin: ' . ($user->is_admin ? 'yes' : 'no'));
    }
}