#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
dir="$(dirname "$root")/bytecode"
mkdir -p "$dir"
for ref in a8e7172b6c411ec320d6045fd4afbd2abc1b4bde origin/ep/variant-guard origin/ep/variant-constructor origin/ep/prototype-keys; do
  name="${ref//\//-}"
  git -C "$root" worktree add --detach "$dir/$name" "$ref" > /dev/null 2>&1
  ln -s "$root/node_modules" "$dir/$name/node_modules"
  (cd "$dir/$name" && node build.js)
  for file in index.js es6/index.js; do
    echo "## $ref $file: bytecode of equal"
    node --print-bytecode --print-bytecode-filter=equal -e "const eq = require('$dir/$name/$file'); let n = 0; for (let i = 0; i < 1e5; i++) if (eq({a: 1}, {a: 1})) n++" | grep -E "Bytecode length|Frame size" | head -2
  done
  for workload in typesDiffer suite es6TypesDiffer es6Suite; do
    echo "## $ref $workload: inlining of equal"
    node --trace-turbo-inlining "$root/ci/measure.js" "$dir/$name" "$workload" | grep -i -E "equal" | sed -E 's/0x[0-9a-f]+/0x/g' | sort | uniq -c | head -20
    echo
  done
done
