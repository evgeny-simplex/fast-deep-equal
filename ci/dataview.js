'use strict';

const path = require('path');
const {spawnSync} = require('child_process');

const variants = path.resolve(process.argv[2]);
const names = process.argv.slice(3);
const files = ['index.js', 'es6/index.js', 'react.js', 'es6/react.js'];

for (const name of names) {
  for (const file of files) {
    const equal = JSON.stringify(path.join(variants, name, file));
    const code = `const eq = require(${equal}); console.log(String(eq(new DataView(new ArrayBuffer(2)), new DataView(new ArrayBuffer(2)))))`;
    const out = spawnSync(process.execPath, ['-e', code], {encoding: 'utf8', timeout: 5000});
    const result = out.error ? `no result in 5 s (${out.error.code})` : (out.stdout.trim() || out.stderr.trim().split('\n')[0]);
    console.log(`${name} ${file}: equal(DataView, DataView) -> ${result}`);
  }
}
