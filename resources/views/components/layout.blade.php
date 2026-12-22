@props(['title' => null])

<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title ? "$title · SCRT" : 'SCRT' }}</title>
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="mx-auto min-h-dvh max-w-2xl bg-canvas px-6 text-ink antialiased">
        <header class="py-8">
            <a href="{{ route('home') }}" class="text-lg font-bold tracking-widest">SCRT</a>
        </header>
        <main class="py-10">
            {{ $slot }}
        </main>
    </body>
</html>
