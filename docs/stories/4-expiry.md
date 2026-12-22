# Story 4: choose when a link expires (optional)

> As a user, I want to set how long my link stays valid, so that it isn't available forever.

**Status:** planned · **Version:** v0.2.0

## Done when

- [ ] I can choose 1 hour, 24 hours, 7 days or 30 days. The default is 24 hours.
- [ ] The server refuses any other value, whatever the browser sends.
- [ ] An expired secret is never handed over, and is deleted.
- [ ] Expired secrets that nobody opens are also deleted, automatically.

## Our thinking

There is no "never" option. A password that stays available forever is exactly what this story is meant to prevent.

## What happened

Nothing yet.
