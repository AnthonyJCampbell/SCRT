# Story 1: create a link

> As a user, I want to turn my password into a link, so that I can share it.

**Status:** next · **Version:** v0.1.0

## Done when

- [ ] I can enter a secret and get a link, with a button to copy it.
- [ ] My browser encrypts the secret. The server never receives the secret or the key.
- [ ] The database holds nothing readable.
- [ ] An empty or too long secret is refused, by the page and by the server.
- [ ] A link can't be guessed, and nobody can create links without limit.

## Our thinking

The usual approach is to send the password to the server and encrypt it there. Then anyone who controls the server can still read it. So the browser does the encrypting, and the key goes in the part of the link after `#`, which browsers never send to a server.

## What happened

Nothing yet.
