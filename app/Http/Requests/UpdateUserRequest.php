<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()
            && ($this->user()->is_admin || (int) $this->user()->id === (int) $this->route('user')->id);
    }

    public function rules(): array
    {
        $isAdmin = (bool) $this->user()->is_admin;

        return [
            'first_name' => ['sometimes', 'required', 'string', 'max:255'],
            'last_name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->route('user')->id)],
            'password' => ['sometimes', 'nullable', 'confirmed', Password::defaults()],
            'is_admin' => [$isAdmin ? 'sometimes' : 'prohibited', 'boolean'],
        ];
    }
}
