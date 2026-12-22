# Roadmap

| Step | Version | Status |
|---|---|---|
| Setup: app, database, tests, automatic checks, agents | | Done |
| [Story 1: create a link](stories/1-create-a-link.md) | v0.1.0 | Done |
| [Story 2: view the secret](stories/2-view-the-secret.md) | v0.1.0 | Done |
| [Story 3: delete after viewing](stories/3-delete-after-viewing.md) | v0.1.0 | Done |
| [Story 4: choose when a link expires](stories/4-expiry.md) | v0.2.0 | Done |
| [Story 5: choose how often a link works](stories/5-number-of-views.md) | v0.3.0 | Done |
| Readme, fresh install, final check | v1.0.0 | Planned |
| Visual polish: one clean, consistent design; desktop first. Includes a **Verberg** / **Toon** button that blurs a secret on screen, a clear success card, the full link in view, a button to make a new secret, and a number of views that you can type or pick from a list | | Planned |
| Hosting: a public demo with sample data | | Planned |
| Performance: one measured check | | Planned |
| [Story 6: limit new links without tracking visitors](stories/6-limit-new-links.md) | | If time allows |
| [Story 7: switch between Dutch and English](stories/7-switch-language.md) | | If time allows |

Stories 1 to 3 are required; 4 and 5 are optional in the assignment. They ship in this order so that everything required works first. Stories 2 and 3 share a pull request because showing and deleting are the same step on the server; 4 and 5 because they change the same form and the same check.
