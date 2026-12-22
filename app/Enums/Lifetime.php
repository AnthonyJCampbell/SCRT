<?php

namespace App\Enums;

use Illuminate\Support\Carbon;

/**
 * How long a link can stay valid. The start page, the validation and the calculation all use this list.
 */
enum Lifetime: string
{
    case OneHour = '1h';
    case OneDay = '1d';
    case SevenDays = '7d';
    case ThirtyDays = '30d';
    case Never = 'never';

    public function label(): string
    {
        return match ($this) {
            self::OneHour => __('1 hour'),
            self::OneDay => __('1 day'),
            self::SevenDays => __('7 days'),
            self::ThirtyDays => __('30 days'),
            self::Never => __('Never'),
        };
    }

    /**
     * The moment from which a link made now stops working, or null when it never expires.
     */
    public function expiresAt(): ?Carbon
    {
        return match ($this) {
            self::OneHour => now()->addHour(),
            self::OneDay => now()->addDay(),
            self::SevenDays => now()->addDays(7),
            self::ThirtyDays => now()->addDays(30),
            self::Never => null,
        };
    }
}
