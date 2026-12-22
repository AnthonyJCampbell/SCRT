# Story 8: visual polish

> As a user, I want a calm and clear design, so that I trust the tool and see at once what to do.

**Status:** built and reviewed · **Version:** v1.0.0

## Acceptance criteria

**One design**

- [x] **8.1** Every page has the same layout: the SCRT word mark with blacked-out letters, and below it one centred card, dark with a yellow accent. *(by eye)*
- [x] **8.2** All text and controls have enough contrast and a visible focus, and nothing scrolls sideways at 375 pixels wide. *(browser)*

**Making a link**

- [x] **8.3** The new link replaces the form: only the full link, until when and how often it works, **Kopieer link** and **Nieuw secret**. *(browser)*
- [x] **8.4** The whole link is readable, without scrolling inside a field. *(browser)*
- [x] **8.5** **Nieuw secret** brings back an empty form with the standard choices. *(browser)*
- [x] **8.6** I can type the number of views. Anything other than a whole number from 1 to 9,999 gives a message and sends nothing. *(browser)*

**Viewing a secret**

- [x] **8.7** **Verberg** takes the secret off the page and shows blurred dots instead; **Toon** brings it back. Neither counts as a view. *(browser)*
- [x] **8.8** Refreshing a page that showed a secret says how to open it again, or that it is gone when no views are left, without a button that can't work. *(browser)*
- [x] **8.9** A link without a complete key says so as soon as it opens, without the button. Pasting the full link in the same tab works straight away. *(browser)*

## Our thinking

Three directions were designed next to each other while stories 4 and 5 were being built. The choice became a mix: the word mark and yellow of the first, the dark tone of the second, and the single calm column of the third.

8.3, 8.8 and 8.9 came out of testing by hand. After a refresh, the key is gone from the address on purpose, so the page can't show the secret again. It should say so, not offer a button that fails.

## What happened

- **Accessibility:** the review found that **Toon geheim** stayed on the page when it could no longer work. With a damaged link, every press used up another view. The button now only stays when trying again makes sense.
- **Also fixed:** the page with a new link wipes itself when you leave, just like the page with a secret, because the link holds the key.
- **Found by hand:** the choice of 1 to 10 views was too narrow, and a list next to a number field was one thing too many. On a phone, the expiry times were spread over two uneven rows.
- **Hiding for real:** the first version only blurred the secret, so it was still in the page for anyone who opened the browser's developer tools. Now it is really taken out. That adds little security, because the person at the screen may see the secret anyway, but "hide" should mean hide.
- **Texts:** the note about encryption is shorter, but still says exactly what happens. "Nothing is sent to the server" would sound better, but it isn't true: the encrypted secret is.
