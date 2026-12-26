#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
builds="$(dirname "$root")/builds"
base="${BASE_COMMIT:-a8e7172b6c411ec320d6045fd4afbd2abc1b4bde}"
declare -A commits=([base]="$base" [base2]="$base" [head]="$(git -C "$root" rev-parse "${HEAD_COMMIT:-HEAD}")")

mkdir -p "$builds"
for build in base base2 head; do
  git -C "$root" worktree add --detach "$builds/$build" "${commits[$build]}"
  ln -s "$root/node_modules" "$builds/$build/node_modules"
  echo "building $build at ${commits[$build]}"
  (cd "$builds/$build" && node build.js)
done
