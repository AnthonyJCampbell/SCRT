# Story 5: choose how often a link works (optional)

> As a user, I want to set how often my link can be used, so that several people can use it.

**Status:** planned · **Version:** v0.3.0

## Done when

- [ ] I can choose 1 to 10 views. The default is 1.
- [ ] The server refuses any other value, whatever the browser sends.
- [ ] Every click on **Show secret** counts as one view. Loading the page doesn't.
- [ ] The secret is deleted after the last view.
- [ ] If more people click at once than there are views left, no extra person gets the secret.

## Our thinking

This extends story 3 rather than replacing it: the secret is still deleted after it is viewed, only now after the last of the chosen views. There is no "unlimited" option, because then it would never be deleted.

## What happened

Nothing yet.
