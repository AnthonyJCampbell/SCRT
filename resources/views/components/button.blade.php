{{-- With an "href" this is a link that looks like a button. --}}
@php($tag = $attributes->has('href') ? 'a' : 'button')
<{{ $tag }} {{ $attributes->class('inline-block rounded-lg bg-accent px-5 py-3 font-semibold text-surface hover:bg-accent-dark aria-disabled:opacity-60') }}>
    {{ $slot }}
</{{ $tag }}>
