# Build log

How the build went, for anyone who wants to follow along. All times are on 22 December 2026.

**Who does what:** one person decides, tests by hand and merges. AI agents (Claude Code) write the tests and the code and review each other's work. One agent, the project manager (PM), coordinates them and reports in plain language.

## Hours

| From | To | Work |
|---|---|---|
| 11:30 | 12:00 | Requirements, approach, how to work with the agents |
| 12:00 | 12:30 | Setup |

## 11:30 Thinking first

- We compared the assignment with the first ideas and corrected a few: the limits belong on the server, "no data can ever leak" is not a promise anyone can keep, and a full review of every small change would eat up the time.
- So reviews follow the risk. Encryption and deletion get every reviewer; later stories get a lighter round.

## 12:00 Setup

- **Baseline:** Laravel's untouched starter went straight to `main`, so this pull request shows only our own changes.
- **Removed:** user accounts, mail, queues, an external font and the hot-reload server.
- **Went wrong:** Windows dropped the `^` from a version number, so the PHP packages failed to install. We set the version in the file instead.
- **Tested the tests:** we broke five things on purpose, such as a font from another website and text too light to read, to see whether the tests would notice. They caught all five.
- **Limits on the agents:** a small guard stops them from merging, pushing to `main` or rewriting history. Its first version would also have blocked publishing a version tag, which we noticed before using it.
- **Went wrong:** GitHub's checks were green, but a fresh install on the Windows laptop took over four minutes. Composer stops any step after five, so setup could have failed on a slow machine. It no longer has that limit.
- **Went wrong:** the full check refused to run while the app was open in another window, because the build tool allows one build at a time. Working and checking happen side by side here, so the build now skips that restriction.
- **Readme:** it described SCRT as if it already worked. It now says what works today, and every pull request has to keep it that way.
