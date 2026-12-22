import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
    globalIgnores(['public/', 'vendor/', 'storage/', 'playwright-report/', 'test-results/']),
    js.configs.recommended,
    { files: ['resources/js/**'], languageOptions: { globals: globals.browser } },
    { ignores: ['resources/js/**'], languageOptions: { globals: globals.node } },
]);
