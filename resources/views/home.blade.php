@use('App\Enums\Lifetime')

<x-layout>
    <section id="create-link">
        <h1>{{ __('Create a secret') }}</h1>
        <x-lead>{{ __('Share passwords and sensitive text safely through a temporary, encrypted link.') }}</x-lead>

        <noscript>
            <p class="mb-7 text-danger">{{ __('Turn on JavaScript to create a link.') }}</p>
        </noscript>

        {{-- "novalidate", because the script shows its own messages, in the language of the page. --}}
        <form novalidate>
            <label for="secret">{{ __('Secret') }}</label>
            {{--
                No "name", so the browser can't send the secret when JavaScript is off.
                No "maxlength", because that silently cuts off a long key when it is pasted.
                The last three are off because some browsers keep the text or send it to a cloud service.
            --}}
            <textarea
                id="secret"
                rows="5"
                placeholder="{{ __('Paste the password or the text that you want to share…') }}"
                aria-describedby="error"
                autocomplete="off"
                spellcheck="false"
                writingsuggestions="false"
            ></textarea>

            <div class="mt-6 mb-8 grid gap-6 md:grid-cols-[1fr_auto]">
                <fieldset>
                    <legend>{{ __('Expires after') }}</legend>
                    <div class="grid grid-cols-6 rounded-lg border border-line bg-field p-0.75 md:flex">
                        @foreach (Lifetime::cases() as $lifetime)
                            {{-- With forced colours, such as in Windows high contrast, the outline replaces the yellow. --}}
                            <label class="relative col-span-2 flex min-h-11 grow items-center justify-center rounded-[0.3125rem] px-2.5 text-[0.9375rem] whitespace-nowrap nth-[n+4]:col-span-3 has-checked:bg-yellow has-checked:font-semibold has-checked:text-black forced-colors:has-checked:outline-2 forced-colors:has-checked:-outline-offset-2">
                                {{-- Invisible, but it covers the whole label and shows the focus. --}}
                                <input
                                    type="radio"
                                    name="expires_in"
                                    value="{{ $lifetime->value }}"
                                    class="absolute inset-0 cursor-pointer appearance-none rounded-[0.3125rem]"
                                    @checked($lifetime === Lifetime::OneDay)
                                >
                                {{ $lifetime->label() }}
                            </label>
                        @endforeach
                    </div>
                </fieldset>
                <div>
                    <label for="views">{{ __('Max. number of views') }}</label>
                    <div class="relative">
                        <input
                            id="views"
                            type="number"
                            name="views"
                            value="1"
                            min="1"
                            max="10"
                            required
                            class="h-13 appearance-[textfield] pr-12 [&::-webkit-inner-spin-button]:appearance-none"
                            aria-describedby="error"
                        >
                        <button
                            type="button"
                            popovertarget="views-choices"
                            aria-label="{{ __('Choose a number') }}"
                            class="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-lg"
                        >
                            <x-icon name="chevron-down" />
                        </button>
                    </div>
                    <div id="views-choices" popover class="grid-cols-5 rounded-lg border border-line bg-field p-1 text-ink open:grid">
                        @foreach (range(1, 10) as $number)
                            <button
                                type="button"
                                value="{{ $number }}"
                                popovertarget="views-choices"
                                popovertargetaction="hide"
                                class="size-11 cursor-pointer rounded-[0.3125rem] hover:bg-yellow hover:text-black"
                            >{{ $number }}</button>
                        @endforeach
                    </div>
                </div>
            </div>

            <x-error
                class="not-empty:mb-4"
                data-empty="{{ __('Enter a secret first.') }}"
                data-too-long="{{ __('Your secret is too long. It can be at most 5,000 characters.') }}"
                data-wrong-number="{{ __('Choose a number from 1 to 10.') }}"
                data-failed="{{ __('Creating the link failed. Please try again.') }}"
                data-unsupported="{{ __('Your browser is too old for SCRT. Update it or use another browser.') }}"
            />
            <x-button id="create" class="w-full">{{ __('Create share link') }}</x-button>
        </form>

        <x-footnote>
            <x-icon name="lock" />
            {{ __('End-to-end encrypted. Your secret is encrypted in your browser and our server can never read it.') }}
        </x-footnote>
    </section>

    <section id="result" hidden>
        <x-icon name="check" class="mb-4.5 size-12 rounded-full bg-yellow stroke-[2.75] p-2.25 text-black" />
        <h1 id="result-heading" tabindex="-1">{{ __('Secret created!') }}</h1>
        <x-lead>{{ __('Share the link below. It is all that the recipient needs to see the secret.') }}</x-lead>

        <h2>{{ __('Link') }}</h2>
        <x-value id="link" class="px-3.5 py-3" />
        <p
            id="limits"
            class="mt-3 mb-7"
            data-until="{{ __('This link works until :moment.') }}"
            data-never="{{ __('This link does not expire.') }}"
            data-views="{{ __('Number of views after which the secret is deleted: :count.') }}"
        ></p>
        <div class="flex gap-3 max-md:flex-col">
            <x-button id="copy"><x-icon name="copy" />{{ __('Copy link') }}</x-button>
            <x-button id="new" secondary>{{ __('New secret') }}</x-button>
        </div>
    </section>
    <x-status
        data-busy="{{ __('Creating the link…') }}"
        data-copied="{{ __('Copied') }}"
        data-copy-failed="{{ __('Copying failed. Select the link and copy it yourself.') }}"
    />
</x-layout>
