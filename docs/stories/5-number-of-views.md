# Story 5: choose how often a link works (optional)

> As a user, I want to set how often my link can be used, so that several people can use it.

**Status:** planned · **Version:** v0.3.0

## Acceptance criteria

- [ ] **5.1** I can choose 1 to 10 views. Without a choice it is 1. *(browser)*
- [ ] **5.2** The server refuses any other value and stores nothing. *(server)*
- [ ] **5.3** Every press on **Toon geheim** counts as one view. Loading the page doesn't. *(server)*
- [ ] **5.4** After the last view the secret is deleted, just as in story 3. *(server)*
- [ ] **5.5** If five people press at the same moment and three views are left, exactly three get the secret. *(server, with truly simultaneous requests)*
- [ ] **5.6** With the secret, the page says how many views are left, or that this was the last one. *(browser)*
- [ ] **5.7** The link stops working at the last view or at its expiry time, whichever comes first. *(server)*

## Our thinking

This extends story 3 rather than replacing it: the secret is still deleted after it is viewed, only now after the last of the chosen views. There is no "unlimited" option, because then it would never be deleted.

## What happened

Nothing yet.
