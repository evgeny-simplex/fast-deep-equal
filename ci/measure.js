'use strict';

const path = require('path');

const [buildDir, name] = process.argv.slice(2);
const now = () => Number(process.hrtime.bigint()) / 1e6;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function speed(fn) {
  let sink = 0;
  const warmed = now() + 300;
  while (now() < warmed) sink += fn();
  let batch = 1;
  for (;;) {
    const start = now();
    for (let i = 0; i < batch; i++) sink += fn();
    if (now() - start >= 10) break;
    batch *= 2;
  }
  const samples = [];
  for (let s = 0; s < 7; s++) {
    let count = 0;
    let elapsed = 0;
    const start = now();
    while (elapsed < 100) {
      for (let i = 0; i < batch; i++) sink += fn();
      count += batch;
      elapsed = now() - start;
    }
    samples.push((count / elapsed) * 1000);
  }
  return {value: median(samples), unit: 'ops/s', sink};
}

let result;
try {
  const workload = require('./workloads')[name];
  const equal = require(path.resolve(buildDir, workload.es6 ? 'es6/index.js' : 'index.js'));
  const {pairs} = workload;
  const correct = pairs.every(([a, b, expected]) => equal(a, b) === expected);
  const run = () => {
    let n = 0;
    for (let i = 0; i < pairs.length; i++) if (equal(pairs[i][0], pairs[i][1])) n++;
    return n;
  };
  result = {...speed(run), correct};
} catch (e) {
  result = {error: String(e && e.message).slice(0, 300)};
}
process.stdout.write(JSON.stringify(result));
