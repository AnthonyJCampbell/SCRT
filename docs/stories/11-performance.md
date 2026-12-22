# Story 11: one measured performance check

> As a user, I want the pages to respond at once, so that sharing a secret takes no longer than sending it in a message.

**Status:** planned

## Acceptance criteria

These are targets to measure against. We adjust the app only where a measurement misses one.

- [ ] **11.1** Lighthouse, Google's standard page test, gives the start page and the page of a secret at least 95 out of 100 for performance. *(measured)*
- [ ] **11.2** A page downloads less than 100 KB in total. *(measured)*
- [ ] **11.3** Making a link and showing a secret each take less than half a second on a normal connection. *(measured)*
- [ ] **11.4** With 10,000 stored secrets, opening one is not noticeably slower than with ten. *(measured)*
- [ ] **11.5** The measurements are written down here, with the date and the circumstances. *(by eye)*

## Our thinking

SCRT has few pages, little JavaScript and a database that looks up one record at a time, so we expect no problems. That is why this is one measurement at the end and not a reviewer in every pull request. Measuring first also prevents work on things that nobody would notice.

Every secret takes about 20 KB because all of them have the same size. That is the one deliberate cost, and 11.4 checks that it doesn't hurt.

## What happened

Nothing yet.
