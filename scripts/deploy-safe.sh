#!/bin/bash
# Safe deploy for almasa-export.com.
#
#   scripts/deploy-safe.sh <from-sha> <to-ref> [--dry-run]
#
# Uploads the files that differ between <from-sha> and <to-ref>, but never the
# generated files listed in DEPLOY-NOTES.md (assets/data/content.js comes from
# MySQL via contentSync.js, and database/data_store.json is the pre-MySQL store).
set -u
FROM=${1:?usage: deploy-safe.sh <from-sha> <to-ref> [--dry-run]}
TO=${2:-HEAD}
MODE=${3:-}

KEY=${ALMASA_SSH_KEY:-$HOME/.ssh/hostinger_almasa}
SSH_HOST=${ALMASA_SSH_HOST:-u128613351@147.79.103.106}
SSH_PORT=${ALMASA_SSH_PORT:-65002}
SITE=${ALMASA_SITE:-domains/almasa-export.com/hbuilds}
R="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o PreferredAuthentications=publickey -o BatchMode=yes -p $SSH_PORT"

GENERATED="assets/data/content.js database/data_store.json"
TS=$(date +%Y%m%d-%H%M%S)

TO_SHA=$(git rev-parse "$TO") || exit 1
ALL=$(git diff --name-only --diff-filter=AM "$FROM" "$TO_SHA") || exit 1
[ -z "$ALL" ] && { echo "nothing to deploy"; exit 0; }

FILES=""
SKIPPED=""
for f in $ALL; do
  case "$f" in
    admin/*|api/*|scripts/*|node_modules/*|*.sql|*.log|.env|*/.*) continue ;;
  esac
  skip=0
  for g in $GENERATED; do [ "$f" = "$g" ] && skip=1; done
  if [ "$skip" = "1" ]; then SKIPPED="$SKIPPED $f"; else FILES="$FILES $f"; fi
done

echo "from $FROM to $TO_SHA"
echo "will deploy:${FILES:- none}"
if [ -n "$SKIPPED" ]; then
  echo "SKIPPED (generated, never pushed from git):$SKIPPED"
fi
[ -z "${FILES// /}" ] && { echo "nothing to deploy"; exit 0; }

if [ "$MODE" = "--dry-run" ]; then echo "dry run, nothing uploaded"; exit 0; fi

rm -rf /tmp/batch_delta && mkdir -p /tmp/batch_delta
tar -cf - $FILES | tar -xf - -C /tmp/batch_delta

printf '%s\n' $FILES > /tmp/batch_files.txt
$R $SSH_HOST "B=\$HOME/domains/almasa-export.com/deploy-backups/$TS; mkdir -p \$B; cd \$HOME/$SITE/current/nodejs; while read -r f; do if [ -f \"\$f\" ]; then mkdir -p \"\$B/\$(dirname \"\$f\")\"; cp -p \"\$f\" \"\$B/\$f\"; fi; done < /dev/stdin; echo backup=\$B" < /tmp/batch_files.txt

rsync -az --stats -e "$R" /tmp/batch_delta/ $SSH_HOST:$SITE/current/nodejs/ 2>&1 | grep -E 'Number of regular files transferred'
rsync -az -e "$R" /tmp/batch_delta/ $SSH_HOST:$SITE/last-source/ >/dev/null 2>&1
$R $SSH_HOST "touch \$HOME/$SITE/current/nodejs/tmp/restart.txt && echo restarted"

# A change to server.js only takes effect when the app process is replaced:
# touching tmp/restart.txt did not recycle it on 15 Dec 2026. Kill this app's
# process (never another site's) and let LiteSpeed start a fresh one.
SITE_SLUG=$(basename "$(dirname "$SITE")")
case " $FILES " in
  *server.js*)
    echo "server.js changed: replacing the $SITE_SLUG app process"
    $R $SSH_HOST "for p in \$(pgrep -f 'lsnode:.*$SITE_SLUG' || true); do kill \$p && echo killed \$p; done" || true
    if command -v curl >/dev/null 2>&1; then
      sleep 2
      code=$(curl -s -o /dev/null -w '%{http_code}' -m 30 "https://$SITE_SLUG/" || true)
      echo "warm-up request: ${code:-failed}"
    fi
    ;;
esac
echo "deployed ${TO_SHA}"
