#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
declare -A commits=(
  [master]=0c93b73b9be70880db4013748ed47c381b55b520
  [pr158]=origin/ep/split-helpers
  [pr158loop]=9816d5e
)

mkdir -p "$variants"
for name in master pr158 pr158loop; do
  git -C "$root" worktree add --detach "$variants/$name" "${commits[$name]}" > /dev/null 2>&1
  ln -s "$root/node_modules" "$variants/$name/node_modules"
  echo "building $name at $(git -C "$variants/$name" rev-parse HEAD)"
  (cd "$variants/$name" && node build.js)
done
