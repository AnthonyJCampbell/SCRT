@props(['name'])

@php($paths = [
    'check' => 'm5 12.5 4.5 4.5L19 7.5',
    'chevron-down' => 'm6 9 6 6 6-6',
    'copy' => 'M9 9h11v11H9zM5 15H4V4h11v1',
    'eye' => 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    'eye-off' => 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M4 20 20 4',
    'lock' => 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
])
{{-- Decoration: the text next to it, or the label of its button, says the same. --}}
<svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    {{ $attributes->class('shrink-0 fill-none stroke-current') }}
>
    <path d="{{ $paths[$name] }}" />
</svg>
