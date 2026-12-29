#!/usr/bin/env bash
# Vercel "ignored build step", run from the project's root directory (frontend or backend).
# Exit 0 skips the build, exit 1 builds. Anything uncertain builds.
#
# 1. If this branch was deployed before, build only when the app changed since that deployment.
# 2. A new branch has no earlier deployment, so compare it with main instead. Before this, the first
#    push of every branch built both the website and the API, even when only one of them changed.
# Tests and notes never reach the site, so changes to them alone don't build.
set -u

same_app() {
  git diff --quiet "$1" HEAD -- . \
    ':(exclude,glob)**/*.md' ':(exclude,glob)**/__tests__/**' ':(exclude,glob)e2e/**' \
    ':(exclude,glob)tests/**' ':(exclude,glob)playwright*.config.ts' ':(exclude)eslint.config.mjs' 2>/dev/null
}

previous="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -n "$previous" ]; then
  git cat-file -e "$previous^{commit}" 2>/dev/null || git fetch --quiet --depth=1 origin "$previous" 2>/dev/null
  if git cat-file -e "$previous^{commit}" 2>/dev/null; then
    if same_app "$previous"; then echo "No app change since the last deployment of this branch: skipping."; exit 0; fi
    echo "The app changed since the last deployment of this branch: building."; exit 1
  fi
fi

# Production always builds unless rule 1 proved that nothing changed.
if [ "${VERCEL_ENV:-}" = "preview" ] && git fetch --quiet --depth=1 origin main 2>/dev/null; then
  if same_app FETCH_HEAD; then echo "Same app as main: skipping this preview."; exit 0; fi
fi
echo "Building."
exit 1
