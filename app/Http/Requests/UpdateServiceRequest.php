<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $service = $this->route('service');

        return [
            'service_category_id' => ['nullable', 'integer', 'exists:service_categories,id'],
            'type' => ['required', Rule::in(['service', 'product'])],
            'name' => ['required', 'string', 'max:255', Rule::unique('services', 'name')->ignore($service)],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('services', 'slug')->ignore($service)],
            'description' => ['required', 'string', 'max:10000'],
            'semantic_keywords' => ['required', 'array', 'max:50'],
            'semantic_keywords.*' => ['required', 'string', 'max:100'],
            'trigger_conditions' => ['required', 'array', 'max:50'],
            'trigger_conditions.*' => ['required', 'string', 'max:500'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
