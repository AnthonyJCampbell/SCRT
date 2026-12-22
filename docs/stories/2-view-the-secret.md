# Story 2: view the secret

> As a user, I want to view a password after opening a link, so that I can save it.

**Status:** built and reviewed · **Version:** v0.1.0, together with stories 1 and 3

## Acceptance criteria

**Viewing**

- [x] **2.1** Opening a link that still works shows a page with the button **Toon geheim**. The secret isn't on the page yet, locked or not. *(server, browser)*
- [x] **2.2** Pressing the button shows exactly what was entered, including line breaks, spaces, accents and emoji. HTML in a secret shows as plain text. *(browser)*
- [x] **2.3** **Kopieer** puts exactly the secret on the clipboard and confirms it. *(browser)*
- [x] **2.4** Everything works with only a keyboard, a screen reader is told when the secret appears, and the accessibility scan finds no problems. *(browser)*

**When something is wrong**

- [x] **2.5** If the key is missing or has the wrong length, the page says the link is incomplete and doesn't contact the server. The secret stays available. *(browser)*
- [x] **2.6** If the server can't be reached or doesn't answer within 10 seconds, the page says so and I can try again. *(browser)*

**Leaving nothing behind**

- [x] **2.7** Once the secret is shown, the key is gone from the address bar. *(browser)*
- [x] **2.8** When I leave the page, the secret is wiped from it. The back button and reopening the closed tab don't bring it back. *(browser for the wiping; by hand in Chrome and Firefox for the rest)*
- [x] **2.9** No page sets a cookie. *(server)*

## Our thinking

The button looks like an extra step, but it protects the secret from being opened by accident. See [decision 2](../decisions.md#2-a-show-secret-button-instead-of-showing-it-at-once).

Browsers keep pages in memory to make the back button fast, and that would keep the secret on screen too. Test browsers switch this off, so an automatic test of the back button would pass even with the problem present. That is why 2.8 is also tried by hand.

If someone changes a character in the key, the page can only tell after fetching the secret, so that secret is lost. We accept this: it takes a deliberate change, and the sender can make a new link.

## What happened

- **Accessibility:** someone who returned to a wiped page wasn't told what to do. The message now says to ask the sender for a new link. The reviewer also wanted a warning on a used link that someone else may have read the password. We left that out and keep the message short: it says that the secret is no longer available.
- **Security:** a secret could still appear when someone left the page while it was being fetched. The request is now cancelled.
- **Can't be fixed:** the browser's own history list keeps the full link. That is harmless after viewing, and is listed with what SCRT can't protect against.
- **By hand:** the back button and a reopened tab were tried by a person in Firefox, and the back button in Chrome as well, because test browsers switch off the memory that causes the problem. Both pass.
