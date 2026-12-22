# Story 5: choose how often a link works (optional)

> As a user, I want to set how often my link can be used, so that several people can use it.

**Status:** built and reviewed · **Version:** v0.3.0, together with story 4

## Acceptance criteria

- [x] **5.1** I can choose how many views, in whole numbers from 1 to 9,999. Without a choice it is 1. *(browser)*
- [x] **5.2** The server refuses any other value and stores nothing. *(server)*
- [x] **5.3** Every press on **Toon geheim** counts as one view. Loading the page doesn't. *(server)*
- [x] **5.4** After the last view the secret is deleted, just as in story 3. *(server)*
- [x] **5.5** If five people press at the same moment and three views are left, exactly three get the secret. *(server, with truly simultaneous requests)*
- [x] **5.6** With the secret, the page says how many views are left, or that this was the last one. *(browser)*
- [x] **5.7** The link stops working at the last view or at its expiry time, whichever comes first. *(server)*

## Our thinking

This extends story 3 rather than replacing it: the secret is still deleted after it is viewed, only now after the last of the chosen views. There is no "unlimited" option, because then it would never be deleted. The first version stopped at 10. That turned out to be a limit without a reason: the sender knows best how many people need the secret. The ceiling of 9,999 is only there because a number needs one.

## What happened

- **Security:** eight processes raced for 40 secrets with three views each. Every secret was handed out exactly three times.
- **Texts:** several sentences said that a link works once. They had to change with this story, including the message on a wiped page, which now also makes sense when there are views left.
