#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
git -C "$root" fetch -q https://github.com/epoberezkin/fast-deep-equal.git +refs/pull/142/head:refs/remotes/pr/142
declare -A commits=(
  [3.1.3]=a8e7172b6c411ec320d6045fd4afbd2abc1b4bde
  [guards-only]=origin/ep/guards-only
  [guards-only-inline]=origin/ep/guards-only-inline
  [pr159]=eb59faca94f57b12808a616b9b60199a61cb6bea
  [pr142]=pr/142
)

mkdir -p "$variants"
for name in 3.1.3 guards-only guards-only-inline pr159 pr142; do
  git -C "$root" worktree add --detach "$variants/$name" "${commits[$name]}" > /dev/null 2>&1
  ln -s "$root/node_modules" "$variants/$name/node_modules"
  echo "building $name at $(git -C "$variants/$name" rev-parse HEAD)"
  (cd "$variants/$name" && node build.js)
done
