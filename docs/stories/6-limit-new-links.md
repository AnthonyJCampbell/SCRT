# Story 6: limit new links

> As the owner of SCRT, I want to stop scripts from making endless links, so that the tool stays available for everyone else.

**Status:** built; a server has to switch it on before the public demo

## Acceptance criteria

- [x] **6.1** From one address, at most 30 links a minute can be made. After that the server refuses and stores nothing. *(server)*
- [x] **6.2** A minute later, making links from that address works again. *(server)*
- [x] **6.3** Reaching the limit has no effect on visitors with another address, or on opening links. *(server)*
- [x] **6.4** The count is kept in memory only and disappears after a minute. No address reaches the database, a file or the log. *(server)*
- [x] **6.5** The limit also holds for a script that skips the page. *(server)*
- [x] **6.6** When the limit is reached, the page says to try again in a minute and my text is still there. *(browser)*

## Our thinking

A captcha involves another company, and a waiting time in the browser alone doesn't help, because a script can skip the browser. We compared these:

| Option | Why not |
|---|---|
| One limit for everyone together | One script could keep everybody else from making links |
| A calculation that the browser must do for every link | Slows an attacker down but doesn't stop one, and is a lot of code |
| Only employees can make links | The best choice for an internal tool, but not possible for a public demo |
| **A limit per address, in memory only** | **Chosen:** someone who floods SCRT only stops themselves |

An IP address is personal data, so we use as little of it as possible: only to count, only in memory and only for a minute. Colleagues often share one address, so the limit is generous.

## Plan

1. Laravel has a limit per address built in. By default it keeps the count in the database; we let it use the server's memory instead. No package needed.
2. Only making links is limited. Opening one stays free.
3. Behind a hosting platform, the address of the visitor is in a header that the platform adds. Reading it wrongly would make everybody count as one visitor, so this has to be tried on the demo itself.

## What happened

- **Not working on a server yet:** the standard store in memory forgets the count after each request, so nothing is limited until the server sets `CACHE_LIMITER=apc` (PHP's APCu extension). That is part of hosting and has not been tried.
- **Changed our minds:** the first plan was one limit for everyone together, to avoid using addresses at all. That would have let one person block the rest.
