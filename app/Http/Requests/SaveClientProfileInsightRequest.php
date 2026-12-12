<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveClientProfileInsightRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'source_notes' => ['required', 'string', 'min:20', 'max:20000'],
            'industry' => ['nullable', 'string', 'max:255'],
            'company_size_indicators' => ['required', 'array', 'max:20'],
            'company_size_indicators.*' => ['required', 'string', 'max:500'],
            'pain_points' => ['required', 'array', 'max:50'],
            'pain_points.*' => ['required', 'string', 'max:1000'],
            'executive_snapshot' => ['required', 'string', 'max:3000'],
            'sentiment' => [
                'required',
                'string',
                Rule::in([
                    'Urgent',
                    'Price Sensitive',
                    'Exploring Options',
                    'Neutral',
                ]),
            ],
        ];
    }
}
