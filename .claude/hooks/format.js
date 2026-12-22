// Runs after an agent edits a file, so formatting never needs attention in a review.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
const file = input.file_path;
const options = { cwd: process.env.CLAUDE_PROJECT_DIR };

if (file.endsWith('.php') && !file.endsWith('.blade.php')) {
    execFileSync('php', ['vendor/bin/pint', file], options);
}

if (/\.(js|css)$/.test(file)) {
    execFileSync(
        process.execPath,
        ['node_modules/prettier/bin/prettier.cjs', '--write', file],
        options,
    );
}
