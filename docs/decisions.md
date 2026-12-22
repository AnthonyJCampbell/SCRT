# Decisions

What we chose, why, and what it costs. Newest last.

## 1. The browser encrypts, the server never gets the key

- **Why:** a leaked database or a curious host then only has unreadable data.
- **How:** AES-GCM, which is built into every modern browser. We write no encryption of our own.
- **Cost:** lose the link and the secret is lost too. Nobody can recover it.

## 2. A "Show secret" button instead of showing it at once

- **Why:** a link is often opened before its recipient sees it. Mail scanners and chat previews visit links automatically, and an AI assistant reading someone's messages may open one by accident. If loading the page used up the secret, it would be gone before the recipient arrived.
- **How:** loading the page only checks whether the secret still exists. Only the click fetches the secret and counts as a view.
- **Cost:** one extra click. It doesn't stop a program that also clicks the button.

## 3. Deleted means deleted

- **Why:** SQLite normally marks deleted data as free space and leaves it in the file.
- **How:** the `secure_delete` setting overwrites it with zeros.
- **Cost:** deleting is slightly slower, which nobody will notice here.

## 4. No accounts, and no data about visitors

- **Why:** what we don't store can't leak. Laravel's standard setup saves every visitor's IP address in a session table, so we don't use sessions at all. The one cookie holds the chosen language, and only someone who switches gets it.
- **Cost:** a sender can't withdraw a link they made.

## 5. Nothing from other websites

- **Why:** the client wants to share secrets without involving third parties.
- **How:** no external fonts, scripts, captcha or error tracking. A browser rule (Content Security Policy) blocks them, and the browser tests fail if one appears.
- **Cost:** no automatic page refresh during development, because that needs an exception to the rule. We'd rather test exactly what we ship.

## 6. Laravel pages with a little JavaScript, no single-page app

- **Why:** there are two pages. The only part that needs JavaScript is the encryption, and that should be small enough to read in one sitting.
- **Cost:** if the app grows many interactive screens, this choice needs another look.

## 7. SQLite as the database

- **Why:** one file, no server to manage, and enough for one short-lived record per secret.
- **Cost:** it fits one server with a disk that keeps its files. Some hosting platforms wipe the disk at every update, so SCRT needs a host that doesn't. If it ever outgrows one server, Laravel can switch to a larger database.

## 8. Reviewers may report every serious problem

- **Why:** we first planned at most three findings per reviewer, to keep reviews readable. That could hide a real problem, so only minor remarks are limited.
- **Cost:** a review can take longer to read when a lot is wrong. That is when it should.

## 9. Dutch and English

- **Why:** the people who will use it are Dutch, but not everyone they share with is.
- **How:** the code contains the English text and `lang/nl.json` the Dutch, which is Laravel's own way. A test fails when a Dutch text is missing. The page follows the browser's language until someone switches; that choice is kept in a cookie, so the link of a secret stays the same.
- **Cost:** the Dutch text is one file away from where it is used.

## 10. Every encrypted secret has the same size

- **Why:** encryption hides what a text says, not how long it is. Someone with the database could tell a 4-digit PIN from a long password, and know which one to go after.
- **How:** the browser fills every secret up to the maximum size before encrypting it, and the server accepts only that size.
- **Cost:** every secret takes about 20 KB, however short it is.

## 11. A limit on new links, per address

- **Why:** a script could otherwise make links without end. A limit per address means that someone who floods SCRT mostly stops themselves.
- **How:** 30 new links a minute per IP address, counted by Laravel's own limiter. The count stays in memory, because an address is personal data and must not end up in the database, a file or a log. A server has to set `CACHE_LIMITER=apc`, or nothing is counted.
- **Cost:** colleagues who share an address share the limit, and someone with many addresses gets past it.

## What SCRT can't protect against

- Someone else who gets the full link and opens it first. The recipient does notice, because the link no longer works.
- A recipient who passes the secret on.
- A laptop or browser extension that is already compromised.
- A hacked server that sends altered code to the browser.
- A copied secret that stays in the clipboard history.
- Someone who uses the same computer and finds the link in the browser history while there are views left.
- A web server that logs IP addresses. SCRT itself stores none, but whoever hosts it has to switch that off.
