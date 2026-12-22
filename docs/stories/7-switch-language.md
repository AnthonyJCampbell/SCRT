# Story 7: switch between Dutch and English (bonus)

> As a user, I want to use SCRT in Dutch or English, so that I can also share secrets with people who don't speak Dutch.

**Status:** in progress · **Version:** v1.2.0

## Acceptance criteria

- [ ] **7.1** Every page has a link that switches to the other language, and shows which one is on. *(browser)*
- [ ] **7.2** Every text on every page exists in both languages, including error messages, dates and the page title. *(server, browser)*
- [ ] **7.3** Switching on the page of a secret keeps the key in the link, doesn't send it to the server and doesn't use up the secret. *(browser)*
- [ ] **7.4** Without a choice, the page follows the language of the browser: Dutch for Dutch, English for every other language. *(server)*
- [ ] **7.5** A cookie is only set when someone switches language. It holds nothing but that choice, and the next visit uses it. *(server, browser)*
- [ ] **7.6** Any other value in that cookie shows a normal page, never an error. *(server)*
- [ ] **7.7** While a new link or a secret is on screen, there is no switch, because the page would load again and lose it. *(browser)*

## Our thinking

The pages are ready for this: their English text is in the code and the Dutch in one file. What needs care is the key. It sits after the `#`, which the server never sees, so switching has to happen in a way that doesn't lose it.

We first wanted to put the language in the address, to keep SCRT free of cookies. That would change the address of a secret and pass the sender's language on to the recipient. A cookie leaves the link alone. Whoever never switches still gets no cookie.

## What happened

Nothing yet.
