{{-- The same page for a used link and one that never existed, so it doesn't tell them apart. --}}
<x-layout :title="__('Secret expired or not found')">
    <h1>{{ __('Secret expired or not found') }}</h1>
    <x-lead>{{ __('This secret no longer exists. It may have expired, been viewed the maximum number of times, or never existed.') }}</x-lead>
    <x-button :href="route('home')">{{ __('Create a new link') }}</x-button>
</x-layout>
