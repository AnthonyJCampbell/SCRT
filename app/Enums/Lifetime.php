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
            self::OneHour => __('1h'),
            self::OneDay => __('24h'),
            self::SevenDays => __('7d'),
            self::ThirtyDays => __('30d'),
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
