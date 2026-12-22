# Story 8: visual polish

> As a user, I want a calm and clear design, so that I trust the tool and see at once what to do.

**Status:** in progress · **Version:** v1.0.0

## Acceptance criteria

**One design**

- [ ] **8.1** Every page has the same layout: the SCRT word mark with blacked-out letters, and below it one centred card, dark with a yellow accent. *(by eye)*
- [ ] **8.2** All text and controls have enough contrast and a visible focus, and nothing scrolls sideways at 375 pixels wide. *(browser)*

**Making a link**

- [ ] **8.3** The new link replaces the form: only the full link, until when and how often it works, **Kopieer link** and **Nieuw geheim**. *(browser)*
- [ ] **8.4** The whole link is readable, without scrolling inside a field. *(browser)*
- [ ] **8.5** **Nieuw geheim** brings back an empty form with the standard choices. *(browser)*
- [ ] **8.6** I can type the number of views or pick it from a list of 1 to 10. Any other number gives a message and sends nothing. *(browser)*

**Viewing a secret**

- [ ] **8.7** **Verberg** blurs the secret on screen and hides it from a screen reader; **Toon** brings it back. Neither counts as a view. *(browser)*
- [ ] **8.8** Refreshing a page that showed a secret says that it was wiped and how to open it again, without a button that can't work. *(browser)*
- [ ] **8.9** A link without a complete key says so as soon as it opens, without the button. Pasting the full link in the same tab works straight away. *(browser)*

## Our thinking

Three directions were designed next to each other while stories 4 and 5 were being built. The choice became a mix: the word mark and yellow of the first, the dark tone of the second, and the single calm column of the third.

8.3, 8.8 and 8.9 came out of testing by hand. After a refresh, the key is gone from the address on purpose, so the page can't show the secret again. It should say so, not offer a button that fails.

## What happened

Nothing yet.
