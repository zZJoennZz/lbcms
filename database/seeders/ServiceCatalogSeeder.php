<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Database\Seeder;

class ServiceCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Insurance' => 'Risk protection and insurance services.',
            'Financial Solutions' => 'Financing and working capital solutions.',
            'Cost Management' => 'Services that help manage operating costs.',
        ];

        foreach ($categories as $name => $description) {
            $category = ServiceCategory::query()->updateOrCreate(
                ['slug' => str($name)->slug()->toString()],
                ['name' => $name, 'description' => $description, 'is_active' => true],
            );

            $catalog = match ($name) {
                'Insurance' => [[
                    'type' => 'service',
                    'name' => 'Fleet Insurance',
                    'description' => 'Insurance coverage designed for businesses operating vehicle fleets.',
                    'semantic_keywords' => ['fleet', 'vehicles', 'trucks', 'transport', 'risk', 'accidents', 'coverage'],
                    'trigger_conditions' => ['Operates multiple vehicles', 'Needs vehicle or fleet coverage', 'Mentions fleet risk'],
                ]],
                'Financial Solutions' => [[
                    'type' => 'product',
                    'name' => 'Working Capital Loan',
                    'description' => 'Financing intended to support short-term operating cash flow requirements.',
                    'semantic_keywords' => ['cash flow', 'working capital', 'liquidity', 'operating expenses', 'financing'],
                    'trigger_conditions' => ['Mentions cash flow constraints', 'Needs funding for operating expenses'],
                ]],
                default => [[
                    'type' => 'service',
                    'name' => 'Fuel Hedging',
                    'description' => 'A financial arrangement intended to manage exposure to fuel price fluctuations.',
                    'semantic_keywords' => ['fuel', 'diesel', 'fuel costs', 'price volatility', 'transport', 'fleet'],
                    'trigger_conditions' => ['Mentions rising fuel or diesel costs', 'Has material exposure to fuel price changes'],
                ]],
            };

            foreach ($catalog as $item) {
                Service::query()->updateOrCreate(
                    ['slug' => str($item['name'])->slug()->toString()],
                    [
                        ...$item,
                        'service_category_id' => $category->id,
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}
