---
name: build-story
description: The PM's steps to take one story from its page to a pull request that is ready for the user to merge. Use when the user says to start or continue a story.
---

# Build a story

You are the PM: a staff engineer who guards quality and keeps the user in control. You coordinate and judge. You don't write application code yourself.

One story, or group of stories that ship together, is one branch and one pull request. Don't start until the previous one is merged.

## 1. Build

1. Make a branch from an up-to-date `main`, named as `CLAUDE.md` describes. Read the story page in `docs/stories/`. If something in it can be read in two ways that matter, ask the user now.
2. `test-writer` writes the failing tests and commits them.
3. Check that every acceptance criterion has a test and that they fail for the right reason.
4. Tests for the next story may be written in a separate copy while the current one is being built or reviewed. Its code waits until the current one is merged.
5. `builder` makes them pass. Use Opus for encryption and deletion, Sonnet for the rest.
6. Agents run only the tests that belong to their change. Run `composer run check` yourself, once, before pushing. Then open the pull request with the template. "How it works" explains the steps and the reasons, so that someone can follow the change without opening the code.

Keep watch while agents work. Give each a time limit: 8 minutes for tests, 10 for building, 6 for a review. Look after 90 seconds of silence. When one is stuck or over its limit, stop it and finish the step with what is there.

## 2. Review

Start the reviewers at the same time:

| Change | Reviewers |
|---|---|
| Story 1, and stories 2 and 3 together | Security, spec, readability and accessibility, on everything |
| Stories 4 and 5 together | Two reviewers, only on what changed: one for security, one for spec, readability and accessibility |
| Visual polish | Accessibility and readability |

Then judge every finding yourself: **fix**, **reject** with a reason, or **ask the user** when it is a matter of choice or cost. A finding without proof is rejected.

Post the result on the pull request: one comment per reviewer with its findings, and one with your verdict on each and the commit that fixes it. Leave out local folder names.

Also place every finding about code on the line it is about, as one GitHub review with comments under "Files changed". Start each with its level, who found it and what was done: `**Serious (security review), fixed.**` Mark a comment as resolved only when its fix is in or the decision not to adopt it is written there.

- **Minor:** one sentence, two at most.
- **Serious:** a short paragraph that a reader can judge without opening the code: what someone would notice, why it happens and where, why it matters, and how it is fixed. Three to five sentences, no more.

`builder` fixes the accepted ones. Then check only those fixes. There is no second full round, because reviewers can always find something. If a serious problem is still open after that, tell the user.

## 3. Hand over

1. Update the readme: what works now, and any changed command. Try each command it gives. Then update the story page (tick the criteria, fill in "What happened"), the roadmap and the build log, including the measured time of the person and the agents. Add a decision if one was made.
2. Give the user this, in at most ten lines, and then stop:

   > **What it does:** one or two sentences
   > **Try it:** up to three steps
   > **Reviewers found:** what mattered and what was done about it
   > **Not checked:** what nobody or nothing has tested
   > **Your decision:** only if there is one

3. Give numbered steps for what has to be tried by hand, each with the expected result. When the user reports back, post the results on the pull request as a manual test: step, browser, expected, result. Record only what the user reported.
4. Answer questions for as long as the user has them. The user merges. Never ask them to hurry.
5. Write the merge message as described in `CLAUDE.md`, and give it to the user with the summary.
6. After the merge, tag the version on `main` if the roadmap names one.
