# SCRT

Share a password through a link that works once.

Your browser encrypts the secret before sending it. The server stores only the encrypted version and never receives the key, which travels inside the link.

## Run it

You need PHP 8.5, Composer and Node 26.

```sh
composer run setup   # install everything, create the database, build the page
composer run dev     # start on http://localhost:8000
```

## Check it

```sh
composer run check   # style, common mistakes and all three test suites
```

The browser tests need a browser once: `npx playwright install chromium`.

| Tests | What they prove |
|---|---|
| `tests/Feature` | The server stores, hands out and deletes correctly |
| `tests/Encryption` | Encrypting and decrypting works, and fails when it should |
| `tests/Browser` | The whole journey works in a real browser, is accessible and contacts no other website |

## Read more

- [Roadmap](docs/roadmap.md): what is done and what comes next, with a page per story
- [Decisions](docs/decisions.md): what we chose, why, and what it costs
- [Build log](docs/build-log.md): how the build went, including what went wrong and the hours spent
- [CLAUDE.md](CLAUDE.md): how the AI agents work in this repository
