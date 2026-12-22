@use('App\Enums\Lifetime')

<x-layout>
    <h1 class="text-4xl font-bold tracking-tight">{{ __('Share a secret') }}</h1>
    <p class="mt-3 text-lg text-muted">{{ __('Send a password safely through a link.') }}</p>

    <noscript>
        <p class="mt-10 text-danger">{{ __('Turn on JavaScript to create a link.') }}</p>
    </noscript>

    <form id="create-link" class="mt-10">
        <label for="secret" class="font-semibold">{{ __('Secret') }}</label>
        {{--
            No "name", so the browser can't send the secret when JavaScript is off.
            No "maxlength", because that silently cuts off a long key when it is pasted.
            The last three are off because some browsers keep the text or send it to a cloud service.
        --}}
        <textarea
            id="secret"
            rows="6"
            class="mt-2"
            aria-describedby="error"
            autocomplete="off"
            spellcheck="false"
            writingsuggestions="false"
        ></textarea>
        <x-error
            class="mt-2"
            data-empty="{{ __('Enter a secret first.') }}"
            data-too-long="{{ __('Your secret is too long. It can be at most 5,000 characters.') }}"
            data-failed="{{ __('Creating the link failed. Please try again.') }}"
            data-unsupported="{{ __('Your browser is too old for SCRT. Update it or use another browser.') }}"
        />
        <fieldset class="mt-6">
            <legend class="font-semibold">{{ __('Expires after') }}</legend>
            <div class="mt-2 flex flex-wrap gap-x-6 gap-y-3">
                @foreach (Lifetime::cases() as $lifetime)
                    <label class="flex items-center gap-2">
                        <input
                            type="radio"
                            name="expires_in"
                            value="{{ $lifetime->value }}"
                            class="size-5 accent-accent"
                            @checked($lifetime === Lifetime::OneDay)
                        >
                        {{ $lifetime->label() }}
                    </label>
                @endforeach
            </div>
        </fieldset>
        <label for="views" class="mt-6 block font-semibold">{{ __('Number of times it can be viewed') }}</label>
        <select id="views" name="views" class="mt-2">
            @foreach (range(1, 10) as $number)
                <option>{{ $number }}</option>
            @endforeach
        </select>
        <x-button id="create" class="mt-6">{{ __('Create link') }}</x-button>
        <p class="mt-4 text-sm text-muted">{{ __('End-to-end encrypted. Your secret is encrypted in your browser. Our server only receives the encrypted version, never the key.') }} {{ __('We keep the encrypted version until the secret is viewed for the last time or the link expires.') }}</p>
    </form>

    <div id="result" class="mt-10" hidden>
        <label for="link" class="font-semibold">{{ __('Link') }}</label>
        {{-- Some browsers bring back what was in a field. This one holds the key. --}}
        <input id="link" class="mt-2" aria-describedby="expiry" autocomplete="off" readonly>
        <p
            id="expiry"
            class="mt-2"
            data-until="{{ __('This link works until :moment.') }}"
            data-never="{{ __('This link does not expire.') }}"
        ></p>
        <x-button id="copy" class="mt-4">{{ __('Copy link') }}</x-button>
    </div>
    <x-status
        data-busy="{{ __('Creating the link…') }}"
        data-copied="{{ __('Copied') }}"
        data-copy-failed="{{ __('Copying failed. Select the link and copy it yourself.') }}"
    />
</x-layout>
