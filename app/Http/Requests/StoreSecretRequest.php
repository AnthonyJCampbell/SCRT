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
            // The browser fills every secret up to the same size, so the size doesn't show how long it is.
            'ciphertext' => ['required', 'string', 'alpha_dash:ascii', 'size:20024'],
            'iv' => ['required', 'string', 'alpha_dash:ascii', 'size:16'],
        ];
    }
}
