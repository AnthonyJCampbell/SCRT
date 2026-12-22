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
| 13:30 | 14:33 | Testing and merging story 1, then stories 2 and 3 |
| 14:33 | 15:02 | Stories 4 and 5, and designs for the visual polish |
| 15:02 | 15:40 | Visual polish, readme and release of v1.0.0 |
| 15:40 | 16:00 | Language switch, limit on new links and the public demo |

**In total for v1.0.0:** 1.5 hours before the lunch break and 2 hours and 10 minutes after it. In between, the agents built story 1 on their own in half an hour.

### Person and agents

Measured from the timestamps in the session log, in minutes.

| Part | Agents working | Only the person |
|---|---|---|
| Requirements and approach | 8 | 21 |
| Setup, criteria and pipeline | 47 | 13 |
| Story 1 | 30 | 0 |
| Story 1: testing by hand, questions, merging | 1 | 7 |
| Stories 2 and 3 | 49 | 2 |
| Stories 4 and 5 | 20 | 8 |
| Design, readme and release, until 15:31 | 30 | 0 |

- **Agents working** is the time in which at least one agent was busy. It includes running the tests on a laptop and waiting for GitHub. Agents that work at the same time count once.
- **Only the person** is the time in which no agent was busy. It is not all the work of the person: from stories 2 and 3 on, testing by hand, reading reviews and deciding happened while the agents went on.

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
- **Found by hand:** a used link still showed the button, and the reviewers had not questioned it. Such a link now shows a clear page as soon as it opens. All 11 manual steps pass.
- **Released:** `v0.1.0`, with everything that is required.

## 14:34 Stories 4 and 5

- **Faster:** building took 5 minutes, because the tests were already written and checked. Two of those tests turned out to be wrong; the builder reported them instead of working around them.
- **In the meantime:** three designs for the visual polish and the criteria for switching language were prepared while the code was being built.

## 15:02 Design and release

- **Designs first:** three directions were compared before any code was written, and the choice became a mix of all three.
- **Found by hand:** after a refresh, a page offered a button that could no longer work, and a new link appeared below the form instead of replacing it. Both came from trying it, not from a test.
- **Side by side:** while the design was being built and tested, the hosting files and the switch between Dutch and English were prepared in separate copies. They follow after v1.0.0.
- **Fewer limits, not more:** the maximum of 10 views went after trying it by hand, together with the list to pick from.
- **Findings next to the code:** what reviewers and the manual tests found is now shown on the lines it is about, also in the earlier pull requests.

## 15:40 After v1.0.0

- **Switching language:** the review found that switching while a secret was being fetched would have used up the only view. The buttons now disappear at such moments.
- **Counter:** the page shows how many characters are used out of 5,000. This came from trying the app by hand.
- **Went wrong:** the language switch and the hosting were each green, but not together. The check of the hosted version expected a Dutch page without asking for one, and SCRT now answers in English then.
- **Online:** the first deployment worked. The demo was then tried from the outside, including attempts to get around the limit.
