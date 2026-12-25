#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
variants="$(dirname "$root")/variants"
declare -A prefixes=([index.js]="" [es6/index.js]=es6 [react.js]=react [es6/react.js]=es6React)

for name in "$@"; do
  for file in index.js es6/index.js react.js es6/react.js; do
    length="$(node --print-bytecode --print-bytecode-filter=equal -e "const eq = require('$variants/$name/$file'); let n = 0; for (let i = 0; i < 1e5; i++) if (eq({a: 1}, {a: 1})) n++" | grep -m3 -E "Bytecode length|Register count|Frame size" | tr '\n' ' ')"
    echo "## $name $file: equal $length"
    for workload in suite json objects dates typesDiffer; do
      prefix="${prefixes[$file]}"
      if [ -n "$prefix" ]; then workload="$prefix${workload^}"; fi
      inlined="$(node --trace-turbo-inlining "$root/ci/measure.js" "$variants/$name" "$workload" | grep -E "^Inlining|^Cannot consider" | grep -E "SharedFunctionInfo (equal|primitiveEqual|sameType)>" | sed -E 's/0x[0-9a-f]+ ?//g; s/\{<SharedFunctionInfo ([A-Za-z]+)>\}/\1/g' | sort | uniq -c | tr -s ' ' | tr '\n' ';')"
      echo "   $workload: $inlined"
    done
  done
done
