<?php

namespace Database\Factories;

use App\Models\ServiceCategory;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'service_category_id' => ServiceCategory::factory(),
            'type' => 'service',
            'name' => ucwords($name),
            'slug' => str($name)->slug()->toString(),
            'description' => fake()->paragraph(),
            'semantic_keywords' => fake()->words(5),
            'trigger_conditions' => [fake()->sentence()],
            'is_active' => true,
        ];
    }
}
