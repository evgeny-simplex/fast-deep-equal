'use strict';

const path = require('path');
const {spawnSync} = require('child_process');

const [mode, ...args] = process.argv.slice(2);
const nest = {
  arrays: (n) => '['.repeat(n) + ']'.repeat(n),
  objects: (n) => '{"a":'.repeat(n) + '1' + '}'.repeat(n),
};

function probe(kind, n, file) {
  try {
    const text = nest[kind](n);
    if (!file) {
      JSON.parse(text);
      return 'ok';
    }
    const equal = require(file);
    return String(equal(JSON.parse(text), JSON.parse(text)));
  } catch (e) {
    return `${e.constructor.name}: ${e.message}`;
  }
}

if (mode === 'probe') {
  const [kind, n, file] = args;
  process.stdout.write(probe(kind, Number(n), file));
  process.exit(0);
}

function fresh(kind, n, file) {
  const out = spawnSync(process.execPath, [__filename, 'probe', kind, String(n), file || ''], {
    encoding: 'utf8',
    maxBuffer: 1 << 20,
  });
  return out.stdout || `exit ${out.status} ${String(out.stderr).slice(0, 200)}`;
}

function maxDepth(kind, file) {
  const ok = (n) => !/Error|exit/.test(fresh(kind, n, file));
  let low = 1;
  let high = 2;
  while (high <= 1e7 && ok(high)) {
    low = high;
    high *= 2;
  }
  if (high > 1e7) return {depth: `>= ${low}`, error: ''};
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (ok(mid)) low = mid;
    else high = mid;
  }
  return {depth: low, error: fresh(kind, high, file)};
}

const variants = path.resolve(args[0]);
const names = args.slice(1);
console.log(`node ${process.version}, fresh process per probe`);
for (const kind of Object.keys(nest)) {
  const parse = maxDepth(kind, '');
  console.log(`JSON.parse, nested ${kind}: deepest ${parse.depth}; one deeper: ${parse.error}`);
  for (const name of names) {
    for (const file of ['index.js', 'es6/index.js', 'react.js', 'es6/react.js']) {
      const r = maxDepth(kind, path.join(variants, name, file));
      console.log(`equal ${name} ${file}, nested ${kind}: deepest ${r.depth}; one deeper: ${r.error}`);
    }
  }
}
