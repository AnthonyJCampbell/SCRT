{{-- With an "href" this is a link that looks like a button. --}}
@props(['secondary' => false])

@php($tag = $attributes->has('href') ? 'a' : 'button')
<{{ $tag }} {{ $attributes->class([
    'inline-flex min-h-12.5 cursor-pointer items-center justify-center gap-2.5 rounded-lg border px-5.5 font-semibold aria-disabled:opacity-60',
    'border-yellow bg-yellow text-black hover:bg-yellow-light' => ! $secondary,
    'border-line hover:border-ink' => $secondary,
]) }}>
    {{ $slot }}
</{{ $tag }}>
