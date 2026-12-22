<?php

namespace App\Http\Requests;

use App\Enums\Lifetime;
use Illuminate\Foundation\Http\Attributes\FailOnUnknownFields;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

/**
 * Checks the data before the controller runs. Laravel answers with status 422 when a rule fails.
 */
#[FailOnUnknownFields] // Refuses extra fields, so a key or a readable secret is never accepted by accident.
class StoreSecretRequest extends FormRequest
{
    /**
     * The ciphertext and the iv are base64url: letters, digits, - and _, which is what "alpha_dash:ascii" allows.
     *
     * @return array<string, list<string|Enum>>
     */
    public function rules(): array
    {
        return [
            // The browser fills every secret up to the same size, so the size doesn't show how long it is:
            // 2 bytes for the length + 15,000 for the text + 16 that encryption adds = 15,018 bytes.
            // Base64url writes every 3 bytes as 4 characters, which makes 20,024.
            'ciphertext' => ['required', 'string', 'alpha_dash:ascii', 'size:20024'],
            'iv' => ['required', 'string', 'alpha_dash:ascii', 'size:16'],
            'expires_in' => ['required', Rule::enum(Lifetime::class)],
            // The maximum is only a technical ceiling: it fits the column and the field on the page.
            'views' => ['required', 'integer:strict', 'between:1,9999'],
        ];
    }
}
