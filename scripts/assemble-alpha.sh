#!/usr/bin/env bash
# Assemble the public Aetheris_Alpha tree: the web build (dist/) plus the
# files in alpha-repo/ (LICENSE, README.md, .nojekyll, Pages workflow).
# Nothing else from this repo goes in: no source, no docs, no history.
#
# Usage: npm run build:web && scripts/assemble-alpha.sh <empty-or-new-dir>
# Used by .github/workflows/publish-alpha.yml; safe to run locally.
#
# Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
out="${1:?usage: assemble-alpha.sh <output dir>}"
dist="$root/dist"
extras="$root/alpha-repo"

fail() { echo "assemble-alpha: $*" >&2; exit 1; }

[ -f "$dist/index.html" ] || fail "no dist/index.html; run 'npm run build:web' first"
[ -d "$extras" ] || fail "missing alpha-repo/"

# No source maps or map references may ship.
if find "$dist" -name '*.map' | grep -q .; then fail "source map files found in dist/"; fi
if grep -rlI 'sourceMappingURL' "$dist" >/dev/null 2>&1; then fail "sourceMappingURL found in dist/"; fi

# dist/ and alpha-repo/ must not overwrite each other.
for f in "$extras"/* "$extras"/.[!.]*; do
  [ -e "$f" ] || continue
  [ -e "$dist/$(basename "$f")" ] && fail "name clash: $(basename "$f") is in both dist/ and alpha-repo/"
done

mkdir -p "$out"
# Output dir may hold a .git (an existing Alpha clone); anything else is an error.
if find "$out" -mindepth 1 -maxdepth 1 ! -name .git | grep -q .; then
  fail "output dir $out is not empty (apart from .git)"
fi

cp -R "$dist"/. "$out"/
cp -R "$extras"/. "$out"/
echo "assemble-alpha: wrote $(find "$out" -path "$out/.git" -prune -o -type f -print | wc -l) files to $out"
