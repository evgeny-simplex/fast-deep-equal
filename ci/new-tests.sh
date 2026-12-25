#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
base=a8e7172b6c411ec320d6045fd4afbd2abc1b4bde
dir="$(dirname "$root")/master"

git -C "$root" worktree add --detach "$dir" "$base"
ln -s "$root/node_modules" "$dir/node_modules"
cd "$dir"
node build.js
echo "existing tests on master $base:"
npx mocha spec/*.spec.js -R dot
for spec in spec/index.spec.js spec/es6tests.js spec/prototypetests.js; do
  git -C "$root" show "HEAD:$spec" > "$dir/$spec"
done
echo "tests of $(git -C "$root" rev-parse HEAD), run on master $base:"
npx mocha spec/index.spec.js -R json > "$root/master.json" || true
node "$root/ci/report.js" "$root/master.json"
