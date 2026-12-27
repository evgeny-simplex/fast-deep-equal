#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
declare -A commits=(
  [master]=0c93b73b9be70880db4013748ed47c381b55b520
  [pr158]=origin/ep/split-helpers
  [noguard]=origin/ep/split-helpers-noguard
  [prev]=9af714b56738067f50161436abb9add2d691f2a1
)

mkdir -p "$variants"
for name in master pr158 noguard prev; do
  git -C "$root" worktree add --detach "$variants/$name" "${commits[$name]}" > /dev/null 2>&1
  ln -s "$root/node_modules" "$variants/$name/node_modules"
  echo "building $name at $(git -C "$variants/$name" rev-parse HEAD)"
  (cd "$variants/$name" && node build.js)
done
