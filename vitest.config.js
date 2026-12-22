import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: { include: ['tests/Encryption/**/*.test.js', '.claude/hooks/**/*.test.js'] },
});
