# Story 9: a public demo

> As the owner of SCRT, I want a demo on the internet, so that someone can try it without installing anything.

**Status:** online at [scrt-production.up.railway.app](https://scrt-production.up.railway.app) · **Version:** v1.2.0

## Acceptance criteria

- [x] **9.1** The demo is only reachable over HTTPS. *(by hand)*
- [x] **9.2** Links it makes start with `https://` and the demo's own address. *(server, by hand)*
- [ ] **9.3** Secrets survive an update or restart of the app. *(by hand)*
- [ ] **9.4** Expired secrets are deleted every minute, as on a laptop. *(by hand)*
- [ ] **9.5** The app writes no IP addresses to its own log. *(by hand)*
- [x] **9.6** The start page says that it is a demo and asks people not to share real passwords. *(browser)*
- [x] **9.7** The app can be built from scratch, and a check proves that for every change. *(pipeline)*

## Our thinking

The client wants no third parties involved, so a real installation belongs on a server of their own. A demo does run at another company. That company only ever has encrypted secrets, but it can see who visits, so the demo is for made-up secrets.

SQLite stays. That rules out platforms that wipe their disk at every update; the app needs a small disk that lasts.

Everything needed to run SCRT is described in one file (`Dockerfile`), so it runs the same way at any hosting company and on a server of the client.

## Going online by itself

Every version that is merged goes online without extra work. The platform follows `main` and waits until all checks on GitHub have passed. One of those checks builds the hosted version, starts it and tries the limit on new links. If a check fails, the old version stays online.

## What happened

- **A hole found by a test:** to count visitors apart, the hosted version has to believe the platform about their address. The first version believed anyone, so a script could have pretended to be someone else and got around the limit. SCRT now only does so where a platform really stands in front of it.
- **Found by the security review:** on a server of your own, a visitor could make up an address, because we read a header that only Railway protects. And an IPv6 connection has endless addresses, so the limit now counts the part that they share.
- **Tried online:** `http` leads to HTTPS, a link works once and then says it is gone, and no other website is contacted. The limit held against 34 requests that each claimed another address.
- **Still open:** 9.3 to 9.5 need an update of the demo, an expired secret and a look at the log.
