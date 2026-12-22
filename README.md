# SCRT

Share a password through a link that works once.

Your browser locks the secret before it leaves your computer. The server only keeps the locked version, and the key travels inside the link, so whoever runs the server can't read your secret.

> **Where we are:** you can turn a secret into a link, and whoever opens it can view the secret once. After that it is deleted. Next: choosing when a link expires and how often it works. See the [roadmap](docs/roadmap.md).

## Run it

You need PHP 8.5, Composer and Node 26.

```sh
composer run setup   # install everything, create the database, build the page
composer run dev     # start on http://localhost:8000
```

The first setup can take a few minutes.

The app itself is in Dutch.

## Check it

```sh
npx playwright install chromium   # once, for the browser tests
composer run check                # code style, common mistakes and all tests
```

| Tests | What they are for |
|---|---|
| `tests/Feature` | The server: what it accepts, hands over, deletes and logs |
| `tests/Encryption` | Locking a secret and opening it again, also with a wrong key or changed data |
| `tests/Browser` | What a visitor sees, whether everyone can use it, and that no other website is contacted |

## Read more

- [Roadmap](docs/roadmap.md): what is done and what comes next, with a page per story
- [Decisions](docs/decisions.md): what we chose, why, and what it costs
- [Build log](docs/build-log.md): how the build went, including what went wrong and the hours spent
- [CLAUDE.md](CLAUDE.md): how the AI agents work in this repository
