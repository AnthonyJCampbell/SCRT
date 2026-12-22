# Story 6: limit new links without tracking visitors

> As the owner of SCRT, I want to stop scripts from making endless links, so that the tool stays available without collecting data about visitors.

**Status:** planned, low priority

## Acceptance criteria

- [ ] **6.1** At most 60 links a minute can be made, by everyone together. After that the server refuses and stores nothing. *(server)*
- [ ] **6.2** A minute later, making links works again. *(server)*
- [ ] **6.3** The limit also holds for a script that skips the page. *(server)*
- [ ] **6.4** Nothing about the visitor is kept for this: no IP address, not even a scrambled one. *(server)*
- [ ] **6.5** When the limit is reached, the page says to try again in a minute and my text is still there. *(browser)*

## Our thinking

The usual solutions don't fit. A captcha involves another company, and remembering IP addresses means keeping personal data. A waiting time in the browser alone doesn't help, because a script can skip the browser.

One limit for everyone together needs no data about anyone. The downside is that someone can use it up on purpose, and others then have to wait. If that happens in practice, the browser could be made to solve a small calculation for every link, which makes flooding expensive.

Until this story is built, the number of new links has no limit. Their size does, from story 1.

## What happened

Nothing yet.
