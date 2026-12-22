# Story 1: create a link

> As a user, I want to turn my password into a link, so that I can share it.

**Status:** next · **Version:** v0.1.0, together with stories 2 and 3

## Acceptance criteria

Each criterion says in brackets which tests prove it.

**Making the link**

- [ ] **1.1** On the start page I can enter a secret of 1 to 5,000 characters and press **Maak link**. I then see a link. *(browser)*
- [ ] **1.2** **Kopieer link** puts exactly that link on the clipboard and confirms it. *(browser)*
- [ ] **1.3** If the secret is empty or too long, the page says so and sends nothing. *(browser)*
- [ ] **1.4** If the server refuses or can't be reached, the page says so and my text is still there. *(browser)*
- [ ] **1.5** Everything works with only a keyboard, and the accessibility scan finds no problems. *(browser)*

**Keeping it private**

- [ ] **1.6** Nothing the browser sends contains the secret or the key. The key is only in the link, after the `#`. *(browser)*
- [ ] **1.7** Every secret gets its own random 256-bit key and its own random IV, so locking the same text twice gives different results. *(encryption)*
- [ ] **1.8** A locked secret only opens with the right key. A wrong key or changed data gives an error, never wrong text. *(encryption)*
- [ ] **1.9** The database gets the locked secret, its IV, a random ID and the time, and nothing else. *(server)*

**Limits, enforced by the server**

- [ ] **1.10** Missing, malformed or too large data is refused and nothing is stored. *(server)*
- [ ] **1.11** The ID in the link has at least 128 random bits, so it can't be guessed. *(server)*

## Our thinking

The usual approach is to send the password to the server and lock it there. Then anyone who controls the server can still read it. So the browser does the locking, and the key goes in the part of the link after `#`, which browsers never send to a server.

A limit on the number of new links is a story of its own: [story 6](6-limit-new-links.md).

## What happened

Nothing yet.
