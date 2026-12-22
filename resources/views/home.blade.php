<x-layout>
    <h1 class="text-4xl font-bold tracking-tight">{{ __('Share a secret') }}</h1>
    <p class="mt-3 text-lg text-muted">{{ __('Send a password through a link.') }}</p>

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
            class="mt-2 block w-full rounded-lg border border-line bg-surface p-3 font-mono"
            aria-describedby="error"
            autocomplete="off"
            spellcheck="false"
            writingsuggestions="false"
        ></textarea>
        {{-- Empty until needed. A screen reader only announces a change in an element that is already there. --}}
        <p
            id="error"
            role="alert"
            class="mt-2 text-danger"
            data-empty="{{ __('Enter a secret first.') }}"
            data-too-long="{{ __('Your secret is too long. It can be at most 5,000 characters.') }}"
            data-failed="{{ __('Creating the link failed. Please try again.') }}"
            data-unsupported="{{ __('Your browser is too old for SCRT. Update it or use another browser.') }}"
        ></p>
        <x-button id="create">{{ __('Create link') }}</x-button>
        <p class="mt-4 text-sm text-muted">{{ __('End-to-end encrypted. Your secret is encrypted in your browser. Our server only receives the encrypted version, never the key.') }}</p>
    </form>

    <div id="result" class="mt-10" hidden>
        <label for="link" class="font-semibold">{{ __('Link') }}</label>
        {{-- Some browsers bring back what was in a field. This one holds the key. --}}
        <input id="link" autocomplete="off" readonly class="mt-2 block w-full rounded-lg border border-line bg-surface p-3 font-mono">
        <x-button id="copy">{{ __('Copy link') }}</x-button>
    </div>
    <p
        id="status"
        role="status"
        class="mt-2"
        data-busy="{{ __('Creating the link…') }}"
        data-copied="{{ __('Copied') }}"
        data-copy-failed="{{ __('Copying failed. Select the link and copy it yourself.') }}"
    ></p>
</x-layout>
