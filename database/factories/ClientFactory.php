<?php

namespace Database\Factories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Client>
 */
class ClientFactory extends Factory
{
    public function definition(): array
    {
        return [
            'client_name' => fake()->name(),
            'company_name' => fake()->company(),
            'industry_id' => null,
            'profile_notes' => fake()->paragraph(),
            'pipeline_stage' => fake()->randomElement([
                'Prospect',
                'Qualification',
                'Needs Analysis',
                'Proposal Sent',
                'Negotiation',
                'Closed-Won',
                'Closed-Lost',
            ]),
        ];
    }
}