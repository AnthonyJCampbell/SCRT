import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:8123';

export default defineConfig({
    testDir: 'tests/Browser',
    forbidOnly: Boolean(process.env.CI),
    reporter: 'list',
    // A missing button fails after 5 seconds instead of 30.
    // The tests read Dutch, so the browser asks for Dutch.
    use: { baseURL, locale: 'nl-NL', trace: 'retain-on-failure', actionTimeout: 5_000 },
    projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],

    // Starts the app on its own port with its own database, so tests never touch your local data.
    webServer: {
        command: 'php artisan migrate:fresh --force && php artisan serve --port=8123 --no-reload',
        url: baseURL,
        env: { DB_DATABASE: resolve('database/browser-tests.sqlite') },
    },
});
