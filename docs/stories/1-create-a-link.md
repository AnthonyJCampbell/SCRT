# Story 1: create a link

> As a user, I want to turn my password into a link, so that I can share it.

**Status:** built and reviewed · **Version:** v0.1.0, together with stories 2 and 3

## Acceptance criteria

Each criterion says in brackets which tests prove it.

**Making the link**

- [x] **1.1** On the start page I can enter a secret of 1 to 5,000 characters and press **Deellink aanmaken**. I then see a link. Most emoji count as two characters, as browsers count them. *(browser)*
- [x] **1.2** **Kopieer link** puts exactly that link on the clipboard and confirms it. *(browser)*
- [x] **1.3** If the secret is empty or too long, the page says so and sends nothing. *(browser)*
- [x] **1.4** If the server refuses or can't be reached, the page says so and my text is still there. *(browser)*
- [x] **1.5** Everything works with only a keyboard, and the accessibility scan finds no problems. *(browser)*

**Keeping it private**

- [x] **1.6** Nothing the browser sends contains the secret or the key. The key is only in the link, after the `#`. *(browser)*
- [x] **1.7** Every secret gets its own random 256-bit key and its own random IV, so locking the same text twice gives different results. *(encryption)*
- [x] **1.8** A locked secret only opens with the right key. A wrong key or changed data gives an error, never wrong text. *(encryption)*
- [x] **1.9** The database gets the locked secret, its IV, a random ID and the time, and nothing else. *(server)*
- [x] **1.12** Every locked secret has the same size, so it doesn't show how long the secret is. Added later, together with stories 2 and 3. *(encryption, server)*

**Limits, enforced by the server**

- [x] **1.10** Missing, malformed or too large data is refused and nothing is stored. *(server)*
- [x] **1.11** The ID in the link has at least 128 random bits, so it can't be guessed. *(server)*

## Our thinking

The usual approach is to send the password to the server and lock it there. Then anyone who controls the server can still read it. So the browser does the locking, and the key goes in the part of the link after `#`, which browsers never send to a server.

A limit on the number of new links is a story of its own: [story 6](6-limit-new-links.md).

## What happened

- **Tests first:** the tests came before the code. Writing them already exposed a leak: when saving fails, Laravel writes the encrypted secret to its log, where it would survive deletion. That is switched off now.
- **Security and GDPR:** no way found to reach a secret or a key, or to get around a limit.
- **Accessibility:** found two problems that every test had missed. Text typed while the link was being made disappeared without warning, and a server that never answered left the page silent. Both are fixed.
- **Acceptance criteria:** all met. The reviewer also broke the code in 14 ways to test the tests: 8 were noticed, 6 were not. We added tests for those six.
- **Found after merging:** the size of a locked secret showed how long the secret was. That became criterion 1.12.
- **Left for later:** the page should say how long a secret is kept. That sentence comes with story 3, because until then nothing is deleted.
