@props(['title' => null])

<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title ? "$title · SCRT" : 'SCRT' }}</title>
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="min-h-dvh bg-page px-3 pt-7 pb-11 text-ink antialiased md:px-6 md:pt-12 md:pb-18">
        <header class="relative mx-auto mb-6 flex min-h-11 max-w-170 items-center justify-between md:mb-8 md:justify-center">
            <x-word-mark />
            <x-language-switch />
        </header>
        <main class="mx-auto max-w-170 rounded-[0.875rem] bg-card px-5 py-7 md:px-12 md:py-11">
            {{ $slot }}
        </main>
    </body>
</html>
