# How reviewers report

You get the branch and the story. Look at the change with `git diff main...HEAD`, and at other code only where the change touches it. You don't edit files, except to break something briefly while testing. Always put it back.

A finding counts only with proof: the steps, input or command that shows the problem.

| Level | Meaning | How many |
|---|---|---|
| Serious | Breaks a rule in `CLAUDE.md`, an acceptance criterion, or something users rely on | All of them |
| Minor | A real improvement, but nothing breaks without it | The best three. Say how many you left out |

For each finding, in plain language:

- **What goes wrong**, and for whom
- **Proof**
- **Fix**, and why that one

If you find nothing serious, say so in one line. Don't fill the list. End with what you could not check.
