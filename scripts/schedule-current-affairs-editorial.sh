#!/bin/sh
# Trusted private host only. Configure external editorial adapters and Supabase in the service environment.
set -eu
umask 077
cd "$(dirname "$0")/.."
manifest=${1:?Pass the absolute path to the trusted editorial adapter manifest}
edition_day=${2:-$(TZ=Asia/Kolkata date +%F)}
# The runner checks this same cutoff for explicit dates and refuses an open window.
if [ "$edition_day" = "$(TZ=Asia/Kolkata date +%F)" ] && [ "$(TZ=Asia/Kolkata date +%H%M)" -lt 900 ]; then
  echo 'Current Affairs reporting window is still open' >&2
  exit 1
fi
export DP_EDITORIAL_METADATA_ONLY=1
for delay in 0 60 120; do
  if [ "$delay" -gt 0 ]; then sleep "$delay"; fi
  if node scripts/run-current-affairs-editorial.mjs "$edition_day" "$manifest"; then exit 0; fi
done
echo 'Current Affairs draft generation did not complete after three scheduled attempts' >&2
exit 1
