#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
builds="$(dirname "$root")/builds"

for build in base base2 head; do
  (cd "$builds/$build/benchmark" && npm install --no-audit --no-fund > /dev/null 2>&1)
done
for round in 1 2; do
  for build in head base base2; do
    echo "## round $round, $build"
    (cd "$builds/$build/benchmark" && node ./ 2> /dev/null | grep -E "^fast-deep-equal")
  done
done
