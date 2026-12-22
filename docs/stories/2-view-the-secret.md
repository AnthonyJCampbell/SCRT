# Story 2: view the secret

> As a user, I want to view a password after opening a link, so that I can save it.

**Status:** next · **Version:** v0.1.0

## Done when

- [ ] Opening the link shows a page with a **Show secret** button. The secret isn't loaded yet.
- [ ] Clicking the button shows the exact secret, including line breaks, accents and emoji.
- [ ] A **Copy** button puts the secret on the clipboard.
- [ ] A link with a missing or damaged key says so, without using up the secret.
- [ ] After leaving the page, the back button or reopening the tab doesn't show the secret again.

## Our thinking

The button looks like an extra step, but it protects the secret from being opened by accident. See [decision 2](../decisions.md#2-a-show-secret-button-instead-of-showing-it-at-once).

Browsers keep pages in memory to make the back button fast, and that would keep the secret on screen too. The page therefore wipes it when you leave.

## What happened

Nothing yet.
