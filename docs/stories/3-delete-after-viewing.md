# Story 3: delete after viewing

> As a user, I want my password to be deleted after the link is opened, so that the tool helps us comply with privacy law (GDPR).

**Status:** in progress · **Version:** v0.1.0, together with stories 1 and 2

## Acceptance criteria

- [ ] **3.1** Handing over the secret and deleting it is one step. Afterwards the record is gone from the database. *(server)*
- [ ] **3.2** The locked secret can't be found in the database file afterwards either. *(server)*
- [ ] **3.3** Opening the link a second time says the secret is no longer available. *(browser)*
- [ ] **3.4** The server's answer is identical for a used link and one that never existed, so it reveals nothing. *(server)*
- [ ] **3.5** If several people press the button at the same moment, exactly one gets the secret. *(server, with truly simultaneous requests)*
- [ ] **3.6** Loading the page without pressing the button deletes nothing, however often it happens. *(server)*
- [ ] **3.7** The start page says that the encrypted secret is stored until it is viewed. *(browser)*

## Our thinking

Checking whether a secret exists and deleting it must be one step in the database. With two steps, two people could both pass the check before the first deletion. The code would look correct, so this gets its own test.

If the connection drops right after the deletion, the secret is lost and the sender has to make a new link. We accept that: losing a secret is safer than showing it twice.

Stories 2 and 3 are built together because showing and deleting are the same step on the server. Built apart, story 2 would need a version that leaves secrets behind.

## What happened

Nothing yet.
