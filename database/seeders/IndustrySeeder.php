<?php

namespace Database\\Seeders;

use App\\Models\\Industry;
use Illuminate\\Database\\Seeder;

class IndustrySeeder extends Seeder
{
    public function run(): void
    {
        $industries = [
            ['name' => 'Personal', 'slug' => 'personal', 'code' => 'PERSONAL', 'description' => 'Individuals and personal clients.', 'icon' => 'fas fa-user', 'color' => 'lime'],
            ['name' => 'Agriculture', 'slug' => 'agriculture', 'code' => 'AGRICULTURE', 'description' => 'Farming, fisheries, and agribusiness.', 'icon' => 'fas fa-wheat-awn', 'color' => 'green'],
            ['name' => 'Construction', 'slug' => 'construction', 'code' => 'CONSTRUCTION', 'description' => 'Construction, engineering, and contracting.', 'icon' => 'fas fa-hard-hat', 'color' => 'orange'],
            ['name' => 'Education', 'slug' => 'education', 'code' => 'EDUCATION', 'description' => 'Schools, training, and educational services.', 'icon' => 'fas fa-graduation-cap', 'color' => 'blue'],
            ['name' => 'Finance', 'slug' => 'finance', 'code' => 'FINANCE', 'description' => 'Banking, insurance, and financial services.', 'icon' => 'fas fa-coins', 'color' => 'emerald'],
            ['name' => 'Healthcare', 'slug' => 'healthcare', 'code' => 'HEALTHCARE', 'description' => 'Healthcare providers and medical services.', 'icon' => 'fas fa-heart-pulse', 'color' => 'red'],
            ['name' => 'Hospitality', 'slug' => 'hospitality', 'code' => 'HOSPITALITY', 'description' => 'Hotels, restaurants, and tourism.', 'icon' => 'fas fa-hotel', 'color' => 'amber'],
            ['name' => 'Manufacturing', 'slug' => 'manufacturing', 'code' => 'MANUFACTURING', 'description' => 'Manufacturing and industrial production.', 'icon' => 'fas fa-industry', 'color' => 'slate'],
            ['name' => 'Real Estate', 'slug' => 'real-estate', 'code' => 'REAL_ESTATE', 'description' => 'Real estate sales, leasing, and property management.', 'icon' => 'fas fa-building', 'color' => 'cyan'],
            ['name' => 'Retail', 'slug' => 'retail', 'code' => 'RETAIL', 'description' => 'Retail, wholesale, and e-commerce.', 'icon' => 'fas fa-store', 'color' => 'pink'],
            ['name' => 'Technology', 'slug' => 'technology', 'code' => 'TECHNOLOGY', 'description' => 'Software, IT, and technology services.', 'icon' => 'fas fa-laptop-code', 'color' => 'indigo'],
            ['name' => 'Transportation & Logistics', 'slug' => 'transportation-logistics', 'code' => 'TRANSPORTATION_LOGISTICS', 'description' => 'Transportation, freight, and logistics.', 'icon' => 'fas fa-truck', 'color' => 'yellow'],
        ];

        foreach ($industries as $index => $industry) {
            Industry::updateOrCreate(
                ['slug' => $industry['slug']],
                [...$industry, 'is_active' => true, 'sort_order' => $index + 1],
            );
        }
    }
}
