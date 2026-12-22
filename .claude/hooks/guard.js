// Runs before every terminal command an agent gives. Merging is the user's decision, so agents can't.
// This catches mistakes. The hard guarantee is the rule on GitHub that protects the main branch.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const MERGE = /(^|[;&|(\n])\s*gh\s+pr\s+merge\b/;
const PUSH = /(^|[;&|(\n])\s*git\b[^;&|\n]*\spush\b([^;&|\n]*)/;

/**
 * Returns why a command is not allowed, or null when it is fine.
 */
export function reasonToBlock(command, currentBranch) {
    if (MERGE.test(command)) return 'Only the user merges pull requests.';

    const push = command.match(PUSH);
    if (!push) return null;

    const options = push[2].trim().split(/\s+/);
    if (options.some((option) => /^(--force|-f$)/.test(option))) {
        return 'Published history is never rewritten.';
    }

    // "git push" without a branch name pushes the branch you are on.
    const [, branch = currentBranch] = options.filter(
        (option) => option && !option.startsWith('-'),
    );
    if (/(^|[:/+])main$/.test(branch)) return 'Changes reach main through a pull request only.';

    return null;
}

if (import.meta.main) {
    try {
        const { tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
        const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' });
        const reason = reasonToBlock(input.command, branch.trim());

        if (reason) {
            console.error(`Blocked: ${reason}`);
            process.exitCode = 2; // 2 tells Claude Code to stop the command.
        }
    } catch (error) {
        console.error(`Blocked: the guard could not check this command (${error.message}).`);
        process.exitCode = 2;
    }
}
