# Story 3: delete after viewing

> As a user, I want my password to be deleted after the link is opened, so that the tool helps us comply with privacy law (GDPR).

**Status:** next · **Version:** v0.1.0

## Done when

- [ ] Once the secret is handed over, it is gone from the database.
- [ ] Opening the link again says the secret is no longer available.
- [ ] That message is the same for a used link and one that never existed, so it reveals nothing.
- [ ] If two people click at the same moment, exactly one gets the secret.
- [ ] Loading the page without clicking deletes nothing.

## Our thinking

Checking whether a secret exists and deleting it must be one step in the database. With two steps, two people could both pass the check before the first deletion. The code would look correct, so this gets its own test.

If the connection drops right after the deletion, the secret is lost and the sender has to make a new link. We accept that: losing a secret is safer than showing it twice.

## What happened

Nothing yet.
