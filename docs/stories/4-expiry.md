# Story 4: choose when a link expires (optional)

> As a user, I want to set how long my link stays valid, so that it isn't available forever.

**Status:** planned · **Version:** v0.2.0

## Acceptance criteria

- [ ] **4.1** I can choose 1 hour, 1 day, 7 days, 30 days or **Nooit** (never). Without a choice it is 1 day. *(browser)*
- [ ] **4.2** The server refuses any other value and stores nothing. *(server)*
- [ ] **4.3** With the link, I see until when it works, or that it doesn't expire. *(browser)*
- [ ] **4.4** Up to that moment the link works. From that moment the server refuses it, with the same answer as for a used link, and deletes the secret. *(server)*
- [ ] **4.5** An expired secret that nobody opens is deleted within an hour. *(server)*
- [ ] **4.6** A link that never expires keeps working until its last view, and is then deleted like any other. *(server)*

## Our thinking

**Nooit** removes the time limit, not the deletion: the secret still disappears after its last view. Only a link that nobody ever opens stays in the database, locked. That is why it is a deliberate choice and 1 day is the default.

## What happened

Nothing yet.
