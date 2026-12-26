#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
declare -A commits=(
  [master]=6a9bddf856402096e0000e5208e59b0a1ed20c43
  [pr131]=origin/ep/review-131
  [pr155]=origin/ep/review-155
  [pr156]=origin/ep/review-156
  [pr158]=origin/ep/review-158
)

mkdir -p "$variants"
for name in master pr131 pr155 pr156 pr158; do
  git -C "$root" worktree add --detach "$variants/$name" "${commits[$name]}" > /dev/null 2>&1
  ln -s "$root/node_modules" "$variants/$name/node_modules"
  echo "building $name at $(git -C "$variants/$name" rev-parse HEAD)"
  (cd "$variants/$name" && node build.js)
done
