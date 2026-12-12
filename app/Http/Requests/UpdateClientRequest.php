<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'company_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'industry_id' => ['sometimes', 'nullable', 'integer', 'exists:industries,id'],
            'profile_notes' => ['sometimes', 'nullable', 'string'],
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
