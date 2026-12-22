import { expect, it } from 'vitest';
import { reasonToBlock } from './guard.js';

it.each([
    ['merging a pull request', 'gh pr merge 3 --squash'],
    ['merging after another command', 'npm test && gh pr merge 3'],
    ['pushing to main', 'git push origin main'],
    ['pushing another branch into main', 'git push origin HEAD:main'],
    ['rewriting published history', 'git push --force origin story-1'],
    ['rewriting it the short way', 'git push -f origin story-1'],
])('stops an agent from %s', (_, command) => {
    expect(reasonToBlock(command, 'story-1')).not.toBeNull();
});

it('stops a plain push while on main, but allows publishing a version', () => {
    expect(reasonToBlock('git push', 'main')).not.toBeNull();
    expect(reasonToBlock('git push -u origin', 'main')).not.toBeNull();
    expect(reasonToBlock('git push origin v0.1.0', 'main')).toBeNull();
});

it.each([
    ['pushing its own branch', 'git push -u origin story-1'],
    ['opening a pull request', 'gh pr create --base main --title "Story 1"'],
    ['updating from main', 'git pull origin main'],
])('allows %s', (_, command) => {
    expect(reasonToBlock(command, 'story-1')).toBeNull();
});
