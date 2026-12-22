@if (config('app.demo'))
    <p class="mb-7 rounded-sm border-l-4 border-yellow bg-notice px-4 py-3 font-semibold text-notice-ink">{{ __('This is a demo. Do not use real passwords.') }}</p>
@endif
