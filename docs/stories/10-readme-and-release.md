# Story 10: readme and release of v1.0.0

> As someone who sees SCRT for the first time, I want to understand and run it with only the readme, so that I don't need anyone's help.

**Status:** done · **Version:** v1.0.0, together with story 8

## Acceptance criteria

- [x] **10.1** The readme says in its first lines what SCRT does and why it is safe, and can be read in about two minutes. *(by eye)*
- [x] **10.2** Someone with PHP, Composer and Node can install and start it with the commands in the readme, in an empty folder. *(by hand, and server tests on GitHub)*
- [x] **10.3** Every command and link in the readme works. *(by hand)*
- [x] **10.4** The readme explains how it works in steps, and where to find the main files. *(by eye)*
- [x] **10.5** The roadmap, story pages, decisions and build log match what was built, including the hours. *(by eye)*
- [x] **10.6** All checks are green on the version that gets the tag `v1.0.0`. *(pipeline)*

## Our thinking

A readme that is written once is soon wrong. It has therefore been updated with every pull request, and says only what works at that moment. This story is the last check: does it still hold for someone who starts from nothing?

## What happened

- **From nothing:** SCRT was installed from GitHub in an empty folder with only the commands in the readme, on a Windows laptop. It took seven and a half minutes on a laptop that was busy with other work, most of it unpacking packages, and then started. GitHub does the same on Linux for every change.
- **Rewritten once more:** the readme had grown with every pull request. It is now written for someone who sees SCRT for the first time.
