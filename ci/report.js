'use strict';

const fs = require('fs');

const {tests} = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const suites = {};
for (const test of tests) {
  const suite = test.fullTitle.slice(0, test.fullTitle.length - test.title.length).trim();
  const s = (suites[suite] = suites[suite] || {total: 0, failed: []});
  s.total++;
  if (test.err && Object.keys(test.err).length > 0) {
    s.failed.push(`${test.title}: ${String(test.err.message).split('\n')[0]}`);
  }
}
let failed = 0;
for (const [suite, {total, failed: f}] of Object.entries(suites)) {
  failed += f.length;
  console.log(`${suite}: ${f.length} of ${total} fail`);
  for (const line of f) console.log(`  ${line}`);
}
console.log(`${failed} of ${tests.length} tests fail on master`);
if (tests.length === 0) process.exit(1);
