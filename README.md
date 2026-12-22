# SCRT

Share a password through a link that disappears after use.

**Try it: [scrt-production.up.railway.app](https://scrt-production.up.railway.app).** It is a demo, so don't share real passwords there.

Your browser encrypts the secret before it leaves your computer. The server only keeps the encrypted version, and the key travels inside the link, so whoever runs the server can't read your secret. You choose when the link expires (1 hour to 30 days, or never) and how often it works. After that, the secret is deleted.

## Run it

You need PHP 8.5, Composer and Node 26.

```sh
composer run setup   # install everything, create the database, build the page
composer run dev     # start on http://localhost:8000
```

The first setup can take a few minutes. The app is in Dutch and English.

## How it works

1. The browser makes a random key and encrypts the secret with it (AES-256-GCM). It first fills every secret up to the same size, so the size doesn't show how long a password is.
2. The server stores the encrypted secret and gives back a random ID. The link becomes `/s/<ID>#<key>`. Browsers never send the part after the `#`, so the server never receives the key.
3. Opening the link only shows a button. A mail scanner or chat preview therefore can't use up a secret.
4. Pressing the button hands over the encrypted secret and counts the view in one database step, so two people can't both get the last one. After the last view, the secret is deleted.
5. The recipient's browser decrypts it, and wipes it from the page when they leave.

| Where | What |
|---|---|
| `resources/js/crypto.js` | All encryption |
| `resources/js/create-link.js`, `show-secret.js` | The two pages |
| `app/Http/Controllers/SecretController.php` | Storing, counting, handing over and deleting |
| `routes/console.php` | Deletes expired secrets every minute |

Nothing is loaded from other websites, and SCRT stores nothing about visitors. It only sets a cookie to remember the language, after someone switches. What it can't protect against is listed at the end of the [decisions](docs/decisions.md).

The image below does everything a server needs. Without it: use HTTPS, run `php artisan schedule:run` every minute and set `CACHE_LIMITER=apc`.

## Host it

`Dockerfile` builds an image that runs on a hosting platform or on your own server. It serves HTTP; put HTTPS in front of it, and let nobody reach it directly.

- `APP_KEY` (required): make one with `php artisan key:generate --show`, and keep it secret.
- `SCRT_DEMO=true`: says on the start page that this is a demo.
- `SCRT_ADDRESS_HEADER=X-Real-IP`: on Railway. Elsewhere, let the web server in front add the visitor's address to `X-Forwarded-For`.
- `SCRT_BEHIND_PLATFORM=false`: only when nothing stands in front of it.
- `PORT`: where it listens, 8080 unless set.
- A volume on `/data`, so secrets survive an update.

Choose a server in the EU, and switch off the access log of whatever stands in front of it: that log holds the addresses of visitors.

## Check it

```sh
npx playwright install chromium   # once, for the browser tests
composer run check                # code style, common mistakes and all tests
```

| Tests | What they are for |
|---|---|
| `tests/Feature` | The server: what it accepts, hands over, deletes and logs |
| `tests/Encryption` | Encrypting a secret and opening it again, also with a wrong key or changed data |
| `tests/Browser` | What a visitor sees, whether everyone can use it, and that no other website is contacted |

## Read more

- [Roadmap](docs/roadmap.md): what is done and what comes next, with a page of acceptance criteria per story
- [Decisions](docs/decisions.md): what we chose, why, and what it costs
- [Build log](docs/build-log.md): how the build went, including what went wrong and the hours spent
- [CLAUDE.md](CLAUDE.md): how the AI agents work in this repository
