<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_name' => ['required', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'industry_id' => ['nullable', 'integer', 'exists:industries,id'],
            'profile_notes' => ['nullable', 'string'],
            'pipeline_stage' => [
                'sometimes',
                'string',
                Rule::in([
                    'Prospect',
                    'Qualification',
                    'Needs Analysis',
                    'Proposal Sent',
                    'Negotiation',
                    'Closed-Won',
                    'Closed-Lost',
                ]),
            ],
        ];
    }
}
