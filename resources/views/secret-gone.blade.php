{{-- The same page for a used link and one that never existed, so it doesn't tell them apart. --}}
<x-layout :title="__('Secret expired or not found')">
    <h1 class="text-4xl font-bold tracking-tight">{{ __('Secret expired or not found') }}</h1>
    <p class="mt-3 text-lg text-muted">{{ __('This secret is no longer available. It may have been viewed already or expired, or it never existed.') }}</p>
    <x-button :href="route('home')" class="mt-10">{{ __('Create a new link') }}</x-button>
</x-layout>
