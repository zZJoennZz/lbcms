<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@example.com');
        $password = Str::password(24);

        $admin = User::firstOrCreate(
            ['email' => $email],
            [
                'first_name' => env('ADMIN_FIRST_NAME', 'System'),
                'last_name' => env('ADMIN_LAST_NAME', 'Administrator'),
                'password' => $password,
                'is_admin' => true,
                'email_verified_at' => now(),
            ],
        );

        if ($admin->wasRecentlyCreated) {
            $this->command?->warn('Initial administrator account created.');
            $this->command?->info('Email: '.$email);
            $this->command?->info('Temporary password: '.$password);
            $this->command?->warn('Save this password now. It will not be displayed again.');
        } elseif (! $admin->is_admin) {
            $admin->forceFill(['is_admin' => true])->save();
        }
    }
}
