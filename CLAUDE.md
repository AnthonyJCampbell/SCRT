# SCRT

A tool to share a password through a link that works once. Laravel 13, SQLite, Blade, Tailwind 4 and a little plain JavaScript.

The main chat is the project manager (PM). It follows the `build-story` skill, delegates the work, and is the only one that talks to the user.

## Rules that are never traded away

1. The secret and its key never reach the server. Not in a request, a log or an error message.
2. The server enforces every limit. What the browser checks is only a convenience.
3. No page contacts another website, and the Content Security Policy is never loosened.
4. Loading a page never uses up a secret. Only the click on **Toon geheim** (show secret) does.

## Stop and ask the user before

- adding a package
- changing how encryption works, or what the `secrets` table stores
- changing or removing a test that was already merged
- building something that no story asks for

## Commands

- `composer run check` runs everything. It must pass before every push.
- Faster, one at a time: `composer run lint`, `composer run test`, `npm run lint`, `npm test`, `npm run test:browser`.
- Run `npm run build` before the browser tests, because they use the built files.
- On Windows, run `composer` through PowerShell. Git Bash can't find it.

## Code

- Prefer the plain solution over the clever one. Code should be easy to follow on a first read.
- Comments say why, or explain what isn't obvious from the code. They don't repeat it.
- HTML: use the element that fits (`main`, `button`, `label`). Add a `div` only when the layout needs it.
- Styling: Tailwind classes, with the colours defined in `resources/css/app.css`. When a piece of markup appears twice, make it a Blade component.
- Test names are plain sentences. A test that proves an acceptance criterion starts with its number, such as `1.8 refuses a secret that is too large`.
- The app speaks Dutch. Write text in the code as English inside `__('...')` and put the Dutch in `lang/nl.json`.

## Branches, commits and pull requests

- A branch is named `type/what-it-does`, in lowercase with hyphens:
  - `story/1-create-a-link`: a story, named after its page in `docs/stories/`. Stories that share a branch: `story/2-3-view-and-delete`.
  - `fix/`, `docs/` or `chore/` for a repair, documents only, or tooling, such as `fix/copy-button-in-firefox`.
- A commit does one thing. Its title says what changed, its body says why, unless the title already makes that clear.
- A pull request's title is short, professional and says what was done, starting with a verb: `Split pipeline checks into separate jobs`, or for a story `Story 1: Create encrypted share links`.
- That title, with the number in front, and the first section become the merge message on `main`, so they must make sense on their own.

## Writing for the user

- Plain language and short. Say what something means for the user, not how it works inside.
- Never report something as working that you didn't run.
- Every pull request brings `README.md` up to date. It describes what works now, not what is planned, and stays short enough to read in two minutes. Details belong in `docs/`.

This repository is public. Keep the client's assignment, company names and personal details out of it.
