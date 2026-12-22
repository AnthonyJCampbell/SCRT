# Story 3: delete after viewing

> As a user, I want my password to be deleted after the link is opened, so that the tool helps us comply with privacy law (GDPR).

**Status:** built and reviewed · **Version:** v0.1.0, together with stories 1 and 2

## Acceptance criteria

- [x] **3.1** Handing over the secret and deleting it is one step. Afterwards the record is gone from the database. *(server)*
- [x] **3.2** The locked secret can't be found in the database file afterwards either. *(server)*
- [x] **3.3** Opening a link that no longer works shows straight away that the secret is no longer available, without the button. *(server, browser)*
- [x] **3.4** The server's answer is identical for a used link and one that never existed, so it reveals nothing. *(server)*
- [x] **3.5** If several people press the button at the same moment, exactly one gets the secret. *(server, with truly simultaneous requests)*
- [x] **3.6** Loading the page without pressing the button deletes nothing, however often it happens. *(server)*
- [x] **3.7** With the new link, the page says after how many views the secret is deleted. *(browser)*

## Our thinking

Checking whether a secret exists and deleting it must be one step in the database. With two steps, two people could both pass the check before the first deletion. The code would look correct, so this gets its own test.

If the connection drops right after the deletion, the secret is lost and the sender has to make a new link. We accept that: losing a secret is safer than showing it twice.

Stories 2 and 3 are built together because showing and deleting are the same step on the server. Built apart, story 2 would need a version that leaves secrets behind.

## What happened

- **One step:** a single database instruction hands over the secret and deletes it. The test lets six visitors press the button at the same moment. It failed every time against a version that first looked and then deleted, and passed every time against ours.
- **Really gone:** the test searches the raw database file for pieces of the encrypted secret, and finds none after viewing.
- **Found by hand:** a used link still showed the button, and only said that the secret was gone after pressing it. The page now checks this when it opens. It only looks, so a preview still can't use up a secret.
- **Security:** the reviewer could not get a secret twice, or use one up from another website.
