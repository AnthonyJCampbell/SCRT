{{-- Laravel uses this page for every error, such as 404 and 500. --}}
<x-layout :title="$__env->yieldContent('title')">
    <h1 class="text-4xl font-bold tracking-tight">@yield('message')</h1>
    <p class="mt-3 text-lg text-muted">
        <a href="{{ route('home') }}" class="underline">{{ __('Back to the start page') }}</a>
    </p>
</x-layout>
