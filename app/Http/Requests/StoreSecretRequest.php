<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\FailOnUnknownFields;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Checks the data before the controller runs. Laravel answers with status 422 when a rule fails.
 */
#[FailOnUnknownFields] // Refuses extra fields, so a key or a readable secret is never accepted by accident.
class StoreSecretRequest extends FormRequest
{
    /**
     * Both fields are base64url: letters, digits, - and _, which is what "alpha_dash:ascii" allows.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            // From 1 character to 5,000 characters of 3 bytes, plus the 16 bytes that encryption adds.
            'ciphertext' => ['required', 'string', 'alpha_dash:ascii', 'between:23,20022'],
            'iv' => ['required', 'string', 'alpha_dash:ascii', 'size:16'],
        ];
    }
}
