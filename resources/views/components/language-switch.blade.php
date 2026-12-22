{{--
    The script saves the choice and loads the page again. That would lose a new link or a shown secret,
    so the switch is hidden while one is on screen.
--}}
<div
    id="languages"
    role="group"
    aria-label="Taal / Language"
    class="absolute inset-y-0 right-0 flex items-center text-[0.9375rem] [body:has(#result:not([hidden]))_&]:hidden"
>
    @foreach (['nl' => 'Nederlands', 'en' => 'English'] as $language => $name)
        <button
            type="button"
            value="{{ $language }}"
            lang="{{ $language }}"
            aria-label="{{ strtoupper($language) }} {{ $name }}"
            aria-pressed="{{ app()->isLocale($language) ? 'true' : 'false' }}"
            class="min-h-11 min-w-11 cursor-pointer rounded-sm text-muted hover:text-ink aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:underline aria-pressed:underline-offset-4"
        >{{ strtoupper($language) }}</button>
    @endforeach
</div>
