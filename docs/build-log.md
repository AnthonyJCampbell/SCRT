# Build log

How the build went, for anyone who wants to follow along. All times are on 22 December 2026.

**Who does what:** one person decides, tests by hand and merges. AI agents (Claude Code) write the tests and the code and review each other's work. One agent, the project manager (PM), coordinates them and reports in plain language.

## Hours

| From | To | Work |
|---|---|---|
| 11:30 | 12:00 | Requirements, approach, how to work with the agents |
| 12:00 | 12:35 | Setup |
| 12:35 | 13:00 | Acceptance criteria, separate pipeline checks |
| 13:00 | 13:30 | Story 1, built by the agents on their own during the lunch break |
| 13:30 | | Testing and merging story 1, then stories 2 and 3 |

### Person and agents

Measured from the timestamps in the session log, in minutes.

| Part | Person | Agents |
|---|---|---|
| Requirements and approach | 21 | 8 |
| Setup, criteria and pipeline | 13 | 47 |
| Story 1: tests, code, reviews, fixes | 0 | 30 |
| Story 1: testing by hand, questions, merging | 7 | 1 |

- **Person** is the time between an answer from the agents and the next message: reading, testing, deciding and typing. It is a minimum, because reading and testing also happen while the agents work.
- **Agents** is the time from a message to the finished answer. It includes running the tests on a laptop and waiting for GitHub. Agents that work at the same time count once.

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

## 12:35 Sharper stories

- **Criteria:** every story now has numbered acceptance criteria that say which tests prove them. Tests carry the same numbers, so code, tests and story can be laid side by side.
- **Changed our minds:** stories 1 to 3 were going to be one pull request. Story 1 now goes first and 2 and 3 follow together, because smaller changes are easier to review well.
- **Set aside:** limiting how many links can be made, without IP addresses or a captcha, needs its own thinking. It became story 6, with a low priority.
- **Merging:** GitHub now refuses to merge into `main` when a check fails.
- **Pipeline:** the checks are split by kind of problem, so the name of a red check says what is wrong.

## 13:00 Story 1

- **Who did what:** one agent wrote 66 tests before there was any code, another wrote the code, four reviewed it at the same time, and the builder fixed what the PM accepted. The PM read all code and tests in between.
- **Worked well:** separate reviewers. The two most useful findings came from the accessibility review, not from the tests or the security review.
- **Went wrong:** six deliberate mistakes went unnoticed by the tests. A green check says less than it seems, so breaking the code on purpose stays part of every review.

## 13:30 Stories 2 and 3

- **Found by hand:** looking at the network data of story 1 showed that the size of an encrypted secret gives away its length. All reviewers had passed it as a small remark. It is now fixed instead of only written down.
- **Simpler:** Laravel set three cookies that nothing used. They are gone.
- **Faster:** agents run only the tests that belong to their change. The full set runs once before every push, and again on GitHub.
- **Visible:** what the reviewers report, and what is done with it, is now posted on the pull request.
- **Went wrong:** writing the tests took 4 minutes, running them 18. Browser tests for a page that didn't exist yet each waited 30 seconds for a button. They now give up after 5, every agent has a time limit, and the PM gets a signal when a step takes too long.
- **Overlap:** the tests for stories 4 and 5 were written while stories 2 and 3 were being built.
