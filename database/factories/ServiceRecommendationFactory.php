<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Service;
use App\Models\ServiceRecommendation;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ServiceRecommendation>
 */
class ServiceRecommendationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'service_id' => Service::factory(),
            'generation_id' => (string) Str::uuid(),
            'relevance_score' => fake()->randomFloat(2, 0, 100),
            'reason' => fake()->sentence(),
            'matched_triggers' => [fake()->sentence()],
            'status' => ServiceRecommendation::STATUS_SUGGESTED,
        ];
    }
}
