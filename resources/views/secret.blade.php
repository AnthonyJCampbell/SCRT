{{-- Only the browser knows whether the link is complete, so the script checks that. --}}
<x-layout :title="__('Show secret')">
    <h1 class="text-4xl font-bold tracking-tight">{{ __('Someone shared a secret with you') }}</h1>
    <p class="mt-3 text-lg text-muted">{{ __('Every time you press the button counts as one view.') }}</p>

    <noscript>
        <p class="mt-10 text-danger">{{ __('Turn on JavaScript to view the secret.') }}</p>
    </noscript>

    {{-- The script shows this button, because it does nothing without JavaScript. --}}
    <x-button id="show" class="mt-10" hidden>{{ __('Show secret') }}</x-button>
    <x-error
        tabindex="-1"
        class="mt-4"
        data-incomplete="{{ __('This link is incomplete. Copy the whole link and open it again.') }}"
        data-unavailable="{{ __('This secret is no longer available. It has already been viewed or has expired.') }}"
        data-failed="{{ __('Fetching the secret failed. Please try again.') }}"
        data-damaged="{{ __('This secret cannot be opened, because the link is damaged. Ask the sender for a new link.') }}"
        data-unsupported="{{ __('Your browser is too old for SCRT. Update it or use another browser.') }}"
        data-wiped="{{ __('The secret has been wiped from this page. Can you still view it again? Then open the link again. Otherwise, ask the sender for a new one.') }}"
    />

    <div id="result" class="mt-10" hidden>
        <h2 id="secret-heading" class="font-semibold" tabindex="-1" aria-describedby="views-left">{{ __('Secret') }}</h2>
        {{-- Not a form field, because browsers bring back what was in one. --}}
        <pre id="secret-text" class="mt-2 rounded-lg border border-line bg-surface p-3 whitespace-pre-wrap wrap-anywhere"></pre>
        <p class="mt-2">{{ __('Save it now: once you leave or reload this page, it disappears from your screen.') }}</p>
        <p
            id="views-left"
            class="mt-2"
            data-some="{{ __('Number of times this secret can still be viewed: :count.') }}"
            data-none="{{ __('This was the last time this secret could be viewed.') }}"
        ></p>
        <x-button id="copy" class="mt-4">{{ __('Copy secret') }}</x-button>
    </div>
    <x-status
        data-busy="{{ __('Fetching the secret…') }}"
        data-copied="{{ __('Copied') }}"
        data-copy-failed="{{ __('Copying failed. Select the secret and copy it yourself.') }}"
    />
</x-layout>
