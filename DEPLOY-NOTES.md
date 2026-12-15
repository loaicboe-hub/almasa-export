# ALMASA deploy notes (read before changing anything)

Site: https://almasa-export.com
App root on the server: ~/domains/almasa-export.com/hbuilds/current/nodejs
Database: u128613351_almasa_db (MySQL on the same server)

## The database is the source of truth

Since 14 Dec 2026 the site's content lives in MySQL, and `assets/data/content.js`
is a GENERATED file. The front end still renders from content.js, so that file
must always match the database.

- A panel save writes the database and then regenerates content.js automatically
  (server.js calls `regenerateContent()` from `contentSync.js`).
- Any deploy that changes product or page data MUST write to MySQL first, then
  regenerate content.js. Never edit content.js by hand, and never ship a content.js
  that was edited outside the database.
- This was learned the hard way: a deploy that updated content.js and the images
  but not the database left `/api/products` serving the old image order for 58
  products, because the API reads MySQL. A restart does not fix that; the rows do.

There is deliberately NO startup reconciliation between content.js and the
database. A sync on boot could overwrite newer panel edits with an older
content.js, which is the worse failure.

## Connecting to MySQL

`db.js` connects to `localhost` on purpose. The hosting layer injects `DB_HOST`
as the public hostname (srvXXXX.hstgr.io), and the MySQL user is only allowed
from localhost, so the injected value is refused. `DB_HOST_INTERNAL` overrides
the host if that ever needs to change.

## Languages

Arabic and English live in the `products`, `categories` and `board_members`
columns and are what the panel edits. French and Russian live in
`product_translations`, `category_translations` and `board_translations`.
The generator only writes French/Russian from those tables, never from English.
Preserve them on every change.

## Security rules already in place

- No hardcoded logins. The admin account is username `admin`; its password is in
  the vault entry "ALMASA admin panel (almasa-export.com)".
- server.js blocks dotfiles, the database folder, source files and backups from
  static serving, sets security headers (helmet, no CSP), rate limits
  `/inquiry` and `/api/inquiries` (6 per 10 min per IP) and `/api/auth/login`
  (10 per 15 min), and locks a login address for 15 minutes after 5 failures.
- JWT is signed with the environment secret, or a generated one stored at
  `database/.jwt_secret` (0600, blocked from the web).
Do not remove these when deploying a new server.js; merge them forward.

## Backups

Every change made here leaves a copy under `~/domains/almasa-export.com/deploy-backups/`.
Restore from there and restart the app if something breaks.

## Restarting

Kill the running `lsnode` process for this app; LiteSpeed starts a fresh one on
the next request. Only ever touch the almasa-export.com app: the account hosts
other sites.

## Deploying from git (read this before any deploy)

Two deploys from different sources once overwrote each other on this site: one
pushed the rich product page and the certification strip to the server without a
commit, and a later deploy from git replaced `assets/js/main.js` and
`assets/data/content.js` with older copies, which took the product detail page and
the certification strip off the live site for a while. The files were restored
from `deploy-backups/`, and the repo was then synced to what the server actually
serves.

To stop that repeating:

### Generated and data files: never push these from git

- `assets/data/content.js` is GENERATED from MySQL by `contentSync.js`. Git may
  track it so the repo can be compared with the server, but a deploy must never
  write it to the server. If a change belongs in the site, make it in the
  database or the admin panel and let the server regenerate the file.
- `database/data_store.json` is the old file-based store from before MySQL. It is
  not a way to change live product data. Treat any edit to it as a database
  change: do it in the panel, not by pushing the file.

### How to deploy

Use `scripts/deploy-safe.sh <from-sha> <to-ref>`. It lists the files that differ
between the two refs, drops the generated ones and prints them as skipped, backs
up whatever it is about to overwrite into `deploy-backups/<timestamp>/`, uploads
the rest, and touches `tmp/restart.txt`.

    ALMASA_SSH_KEY=~/.ssh/hostinger_almasa scripts/deploy-safe.sh <old-sha> main
    ALMASA_SSH_KEY=~/.ssh/hostinger_almasa scripts/deploy-safe.sh <old-sha> main --dry-run

Checklist if you deploy by hand instead:

1. `git diff --name-only <old-sha> main` and read the list before uploading.
2. Remove `assets/data/content.js` and `database/data_store.json` from that list.
3. Back up every file you are about to overwrite into `deploy-backups/<timestamp>/`.
4. Upload only the remaining files, then touch `tmp/restart.txt`.
5. After the deploy, confirm `assets/data/content.js` on the server still has the
   same checksum it had before you started, and open a product page to confirm the
   detail sections and the certification strip still render.

Only ever touch the almasa-export.com directory. The account hosts other sites.
