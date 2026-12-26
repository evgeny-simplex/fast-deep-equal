'use strict';

const path = require('path');

const variants = path.resolve(process.argv[2]);
const [base, ...others] = process.argv.slice(3);
const files = (process.env.FILES || 'index.js es6/index.js react.js es6/react.js').split(' ');

const jsonValues = ['null', 'true', 'false', '0', '1', '""', '"x"', '[]', '[1]', '{}', '{"a":1}'];
const inputs = jsonValues.map((text) => [text, () => JSON.parse(text)]);
for (const name of Object.getOwnPropertyNames(Object.prototype)) {
  for (const value of jsonValues) {
    const text = `{${JSON.stringify(name)}:${value}}`;
    inputs.push([text, () => JSON.parse(text)]);
    inputs.push([`null-prototype ${text}`, () => Object.assign(Object.create(null), JSON.parse(text))]);
  }
}
inputs.push(['null-prototype {}', () => Object.create(null)]);
inputs.push(['null-prototype {"a":1}', () => Object.assign(Object.create(null), {a: 1})]);

function results(variant, file) {
  const equal = require(path.join(variants, variant, file));
  const out = [];
  for (const [, x] of inputs) {
    for (const [, y] of inputs) {
      try {
        out.push(String(equal(x(), y())));
      } catch (e) {
        out.push(`throws ${e.constructor.name}: ${e.message}`);
      }
    }
  }
  return out;
}

const label = (i) => `${inputs[Math.floor(i / inputs.length)][0]} vs ${inputs[i % inputs.length][0]}`;

console.log(`${inputs.length} inputs, ${inputs.length ** 2} ordered pairs per build`);
for (const file of files) {
  const before = results(base, file);
  for (const variant of [base, ...others]) {
    const after = variant === base ? before : results(variant, file);
    const thrown = {};
    after.forEach((r, i) => {
      if (r.startsWith('throws')) (thrown[r] = thrown[r] || []).push(i);
    });
    console.log(`## ${variant} ${file}`);
    for (const [error, list] of Object.entries(thrown)) {
      console.log(`  ${list.length} pairs ${error}; first: ${label(list[0])}`);
    }
    if (Object.keys(thrown).length === 0) console.log('  no pair throws');
    if (variant === base) continue;
    const changes = {};
    after.forEach((r, i) => {
      if (r === before[i]) return;
      const key = `${before[i].startsWith('throws') ? 'threw' : before[i]} -> ${r.startsWith('throws') ? 'throws' : r}`;
      (changes[key] = changes[key] || []).push(i);
    });
    for (const [change, list] of Object.entries(changes)) {
      console.log(`  ${list.length} pairs ${change} against ${base}`);
      if (!change.startsWith('threw')) for (const i of list.slice(0, 200)) console.log(`    ${label(i)}`);
    }
    if (Object.keys(changes).length === 0) console.log(`  no result differs from ${base}`);
  }
}
