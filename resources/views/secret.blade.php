{{-- Only the browser knows whether the link is complete, so the script checks that. --}}
<x-layout :title="__('View secret')">
    <h1>{{ __('View secret') }}</h1>

    <noscript>
        <p class="mt-7 text-danger">{{ __('Turn on JavaScript to view the secret.') }}</p>
    </noscript>

    {{-- The script shows this part when the link is complete. --}}
    <section id="intro" hidden>
        <x-lead>{{ __('This secret is decrypted in your browser. The server does not see what it says.') }}</x-lead>
        <x-button id="show" class="w-full">{{ __('Show secret') }}</x-button>
    </section>
    <x-error
        tabindex="-1"
        class="not-empty:mt-4"
        data-incomplete="{{ __('This link is incomplete. Copy the whole link and open it again.') }}"
        data-unavailable="{{ __('This secret is no longer available. It has already been viewed or has expired.') }}"
        data-failed="{{ __('Fetching the secret failed. Please try again.') }}"
        data-damaged="{{ __('This secret cannot be opened, because the link is damaged. Ask the sender for a new link.') }}"
        data-unsupported="{{ __('Your browser is too old for SCRT. Update it or use another browser.') }}"
        data-wiped="{{ __('The secret has been wiped from this page. Can you still view it again? Then open the link again. Otherwise, ask the sender for a new one.') }}"
    />

    {{-- The script adds "data-blurred" here to hide the secret from people who look along. --}}
    <section id="result" class="group" hidden>
        <p
            id="views-left"
            class="mt-4.5 mb-7 rounded-sm border-l-4 border-yellow bg-notice px-4 py-3 font-semibold text-notice-ink"
            data-some="{{ __('Number of times this secret can still be viewed: :count.') }}"
            data-none="{{ __('This was the last time this secret could be viewed.') }}"
        ></p>
        <h2 id="secret-heading" tabindex="-1" aria-describedby="views-left">{{ __('Content') }}</h2>
        <x-value id="secret-text" class="p-4.5 text-[1.3125rem] group-data-blurred:blur-sm group-data-blurred:select-none" />
        <p class="mt-3 mb-6">{{ __('Save it now: once you leave or reload this page, it disappears from your screen.') }}</p>
        <div class="flex gap-3 max-md:flex-col">
            <x-button id="copy"><x-icon name="copy" />{{ __('Copy') }}</x-button>
            <x-button id="blur" secondary>
                <x-icon name="eye" class="group-data-blurred:hidden" />
                <span class="group-data-blurred:hidden">{{ __('Hide') }}</span>
                <x-icon name="eye-off" class="hidden group-data-blurred:block" />
                <span class="hidden group-data-blurred:inline">{{ __('Show') }}</span>
            </x-button>
        </div>
    </section>
    <x-status
        data-busy="{{ __('Fetching the secret…') }}"
        data-copied="{{ __('Copied') }}"
        data-copy-failed="{{ __('Copying failed. Select the secret and copy it yourself.') }}"
    />
    <x-footnote>
        <a href="/" class="inline-flex min-h-11 items-center text-base text-ink underline underline-offset-4">{{ __('Share a secret yourself') }}</a>
    </x-footnote>
</x-layout>
