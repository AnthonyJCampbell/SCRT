# Story 4: choose when a link expires (optional)

> As a user, I want to set how long my link stays valid, so that it isn't available forever.

**Status:** built and reviewed · **Version:** v0.3.0, together with story 5

## Acceptance criteria

- [x] **4.1** I can choose 1 hour, 24 hours, 7 days, 30 days or **Nooit** (never). Without a choice it is 1 day. *(browser)*
- [x] **4.2** The server refuses any other value and stores nothing. *(server)*
- [x] **4.3** With the link, I see until when it works, or that it doesn't expire. *(browser)*
- [x] **4.4** Up to that moment the link works. From that moment the server refuses it, with the same answer as for a used link, and deletes the secret. *(server)*
- [x] **4.5** An expired secret that nobody opens is deleted within a minute. *(server)*
- [x] **4.6** A link that never expires keeps working until its last view, and is then deleted like any other. *(server)*

## Our thinking

**Nooit** removes the time limit, not the deletion: the secret still disappears after its last view. Only a link that nobody ever opens stays in the database, locked. That is why it is a deliberate choice and 1 day is the default.

## What happened

- **Security:** no way found to open a link after it had expired, not even at the exact moment.
- **Keeping our word:** the page says we keep a secret until the link expires, but the first version cleaned up once an hour. An unopened secret could stay an hour longer than promised. The clean-up now runs every minute.
