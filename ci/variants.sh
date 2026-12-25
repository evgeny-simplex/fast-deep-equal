#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
declare -A commits=(
  [3.1.3]=a8e7172b6c411ec320d6045fd4afbd2abc1b4bde
  [inline]=b20dd6b
  [keys]=origin/ep/guards-only-inline-keys
  [switch]=origin/ep/guards-only-inline-switch
)

mkdir -p "$variants"
for name in 3.1.3 inline keys switch; do
  git -C "$root" worktree add --detach "$variants/$name" "${commits[$name]}" > /dev/null 2>&1
  ln -s "$root/node_modules" "$variants/$name/node_modules"
  echo "building $name at $(git -C "$variants/$name" rev-parse HEAD)"
  (cd "$variants/$name" && node build.js)
done
