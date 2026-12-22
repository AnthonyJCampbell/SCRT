{{-- Laravel uses this page for every error, such as 404 and 500. --}}
<x-layout :title="$__env->yieldContent('title')">
    <h1>@yield('message')</h1>
    <x-button :href="route('home')" class="mt-7">{{ __('Back to the start page') }}</x-button>
</x-layout>
