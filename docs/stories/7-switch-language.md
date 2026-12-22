# Story 7: switch between Dutch and English (bonus)

> As a user, I want to use SCRT in Dutch or English, so that I can also share secrets with people who don't speak Dutch.

**Status:** done · **Version:** v1.1.0

## Acceptance criteria

- [x] **7.1** Every page has a button that switches to the other language, and shows which one is on. *(browser)*
- [x] **7.2** Every text on every page exists in both languages, including error messages, dates and the page title. *(server, browser)*
- [x] **7.3** Switching on the page of a secret keeps the key in the link, doesn't send it to the server and doesn't use up the secret. *(browser)*
- [x] **7.4** Without a choice, the page follows the language of the browser: Dutch for Dutch, English for every other language. *(server)*
- [x] **7.5** A cookie is only set when someone switches language. It holds nothing but that choice, and the next visit uses it. *(server, browser)*
- [x] **7.6** Any other value in that cookie shows a normal page, never an error. *(server)*
- [x] **7.7** While a new link or a secret is on screen, there is no switch, because the page would load again and lose it. *(browser)*
- [x] **7.8** Below the text field I see how many characters I have typed out of 5,000. The number is written the way the language does it. *(browser)*

## Our thinking

The pages are ready for this: their English text is in the code and the Dutch in one file. What needs care is the key. It sits after the `#`, which the server never sees, so switching has to happen in a way that doesn't lose it.

We first wanted to put the language in the address, to keep SCRT free of cookies. That would change the address of a secret and pass the sender's language on to the recipient. A cookie leaves the link alone. Whoever never switches still gets no cookie.

## What happened

The first button names, **Nederlands** and **English**, failed the accessibility check: a name has to contain the text you see, or voice control can't find the button. They are now **NL Nederlands** and **EN English**.

Review found that switching at the wrong moment could cost something: a view while a secret was being fetched, or the text just typed. The switch is now hidden at those moments. It also found that the maintenance page ignored the language.

Trying the app by hand showed that you only learned about the limit of 5,000 characters after going over it. A counter below the text field (7.8) now shows it while you type.
- **Found by hand:** in a very narrow window the buttons overlapped the word mark. They now stand next to it.
