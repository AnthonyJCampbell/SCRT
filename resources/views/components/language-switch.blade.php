{{--
    The script saves the choice and loads the page again. That would lose what is typed, a new link or a
    shown secret, and use up a view when a request is running. The switch is hidden at those moments.
--}}
<div
    id="languages"
    role="group"
    aria-label="Taal / Language"
    class="flex items-center md:absolute md:inset-y-0 md:right-0 text-[0.9375rem] [body:has(#result:not([hidden]),button[aria-disabled=true],#secret:not(:placeholder-shown))_&]:hidden"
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
