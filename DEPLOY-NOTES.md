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

## Restarting after a server.js change

`scripts/deploy-safe.sh` now replaces the app process itself whenever `server.js`
is in the batch: it kills the `lsnode` process whose command line names this site
and then makes one request so LiteSpeed starts a fresh one, printing the status.

This was added on 15 Dec 2026 because touching `tmp/restart.txt` alone did not
recycle the running process: `GET /api/settings` kept serving the previous
server.js for an hour after the file on disk had changed. Static files (JS, CSS,
images, content.js) are read from disk per request and need no restart, which is
why every other deploy looked instant. A change to `server.js` is the exception.

If you deploy by hand instead of with the script, the procedure in "Restarting"
above is what to do: kill the `lsnode` process for this app only, then make one
request. The account hosts other sites, so never kill a process whose command
line does not name almasa-export.com.

## The admin panel is edited on the server

`admin/index.html` and `admin/admin.js` carry work that was written directly on
the server: bilingual product fields (`prodTagEn`, `prodVarietyEn`,
`prodSeasonEn`, `prodPackagingEn`, `prodDescriptionAr/En`, `prodOriginAr/En`,
`prodTempAr/En`, `prodSpecsAr/En`) and the save/load code behind them. The repo
was synced up to the server's copies on 15 Dec 2026, so the two now match byte
for byte.

`scripts/deploy-safe.sh` deliberately never uploads `admin/*`. That keeps a stale
repo copy from wiping the panel, but it also means the server is the source of
truth for the admin files: if the panel is edited on the server, copy those files
back into the repo rather than the other way round, and commit them.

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

## Database drift: what the repo does not describe

MySQL is the source of truth for the live site. The repo is not a copy of it, and
two things differ in ways that will break the site if someone assumes otherwise.

### board_members

- The live table has two columns the schema file does not: `badge_ar` and
  `badge_en`. They hold the sector label shown on each card (القطاع المالي,
  القطاع التجاري, ...). The front end prefers the column and only falls back to
  guessing a badge from the role text.
- The live rows are ids 22-32. The ids are that high because the table was filled
  by an earlier import, not from the seed.
- `database/schema.sql` seeds ids 1-11 and has no badge columns.

Consequence: running that seed against the live database does NOT reproduce the
live board. The eleven seed rows would be inserted as new people next to the
existing eleven, because their ids do not collide, and the board would show
twenty-two cards with duplicates. The seed is for a fresh install only. Never run
it against the live database.

Safe way to add or change a board member:

1. Preferred: the admin panel at /admin, board manager. It writes the database
   and regenerates content.js in one step.
2. If you must use SQL: INSERT or UPDATE `board_members` with `name_ar`, `name_en`,
   `role_ar`, `role_en`, `bio_ar`, `bio_en`, `badge_ar`, `badge_en`, `image_url`,
   `sort_order` and `is_active = 1`. Do not invent an id; let it auto-increment.
   Then regenerate content.js (any panel save does it, or run the generator in
   contentSync.js), because the French and Russian board lists are read from
   content.js rather than the API.
3. Put the photo in `assets/images/board/` on the server, upload it like any other
   asset, and keep the file name referenced in `image_url`.
4. Verify `GET /api/board` returns the expected number of members and that the
   live page renders the card with a real photo, not the fallback diamond.

### data_store.json

`database/data_store.json` is the file-based store from before MySQL. It is still
in the repo and still matches the copy on the server, but it is NOT how live
product or content data changes. Editing it changes nothing on the live site while
MySQL is connected, and pushing it is pointless at best. Make product changes in
the admin panel, which writes MySQL.

### The old deploy script is dead

`/tmp/almasa_deploy.sh` was the earlier deploy helper. It uploads every changed
file, including the generated `assets/data/content.js`, which is exactly how the
product page was wiped once. It is retired. Use `scripts/deploy-safe.sh`, which
skips generated files, backs up what it overwrites, and supports `--dry-run`.

### Contacts are not in the database

The `contacts` block in `content.js` (branch titles, addresses, phones, emails,
websites, `whatsappNumber`) is hand-authored in that file. `contentSync.js` does
not read or write it: a regeneration loads the current file and only rewrites
products, categories, board and certifications from MySQL, so the contacts block
is preserved exactly as it is in the file on the server. Editing it there is
therefore safe and survives panel saves, but it must be edited on the server and
committed in git so the two stay equal (the deploy script never uploads it).

The Russian contacts block is the one to watch. It was produced by
`scratch/build_russian_content.js`, which hardcoded placeholder values: different
branch addresses, phone numbers +20 100 234 5678 / +20 111 987 6543, no emails or
websites, and `whatsappNumber` +201002345678. On 15 Dec 2026 the `whatsappNumber`
was corrected to +201068868780 so the Russian floating button and RFQ handoff
reach the real company WhatsApp. The Russian branch phones and addresses are
still placeholders and need the real values from the Arabic block, translated.

### company_whatsapp is still a placeholder

`site_settings.company_whatsapp`, and therefore `GET /api/settings`, still holds
"+20 100 000 0000". Nothing on the front end reads it today: the floating
WhatsApp button and the RFQ form handoff both use
`contacts.whatsappNumber` from `content.js`. Replace it with the real company
number before any code starts relying on it, and do not copy it into anything
else in the meantime.
