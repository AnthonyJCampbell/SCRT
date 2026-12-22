# Story 4: choose when a link expires (optional)

> As a user, I want to set how long my link stays valid, so that it isn't available forever.

**Status:** planned · **Version:** v0.2.0

## Acceptance criteria

- [ ] **4.1** I can choose 1 hour, 1 day, 7 days or 30 days. Without a choice it is 1 day. *(browser)*
- [ ] **4.2** The server refuses any other value and stores nothing. *(server)*
- [ ] **4.3** With the link, I see until when it works. *(browser)*
- [ ] **4.4** Up to that moment the link works. From that moment the server refuses it, with the same answer as for a used link, and deletes the secret. *(server)*
- [ ] **4.5** An expired secret that nobody opens is deleted within an hour. *(server)*

## Our thinking

There is no "never" option. A password that stays available forever is exactly what this story is meant to prevent.

## What happened

Nothing yet.
