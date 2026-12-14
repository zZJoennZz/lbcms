<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewServiceOpportunityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(['suggested', 'declined'])],
            'follow_up_at' => ['nullable', 'date', 'after_or_equal:today'],
            'review_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
