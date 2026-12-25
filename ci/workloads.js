'use strict';

const path = require('path');

const baseSpec = path.resolve(__dirname, '../../builds/base/spec');
const copy = (x) => JSON.parse(JSON.stringify(x));

function suitePairs(files) {
  const pairs = [];
  for (const file of files) {
    for (const suite of require(path.join(baseSpec, file))) {
      for (const test of suite.tests) {
        if (test.skip || test.description == 'pseudo array and equivalent array are not equal') continue;
        pairs.push([test.value1, test.value2, test.equal]);
      }
    }
  }
  return pairs;
}

function doc(depth) {
  if (depth === 0) return {id: depth, name: 'leaf', on: true, none: null, n: [1, 2, 3]};
  const o = {type: 'node', depth, tags: ['a', 'b'], children: []};
  for (let i = 0; i < 4; i++) o.children.push(doc(depth - 1));
  return o;
}

const json = doc(4);
const objects = Array.from({length: 100}, (_, i) => ({id: i, name: `item${i}`, tags: ['x', 'y'], on: i % 2 === 0}));
const dates = Array.from({length: 100}, (_, i) => new Date(Date.UTC(2020, 0, 1 + i)));

class A {
  constructor() {
    this.x = 1;
  }
}
class B {
  constructor() {
    this.x = 1;
  }
}
const typesDiffer = [];
for (let i = 0; i < 25; i++) {
  typesDiffer.push([{}, [], false], [new A(), new B(), false], [new Date(0), {}, false], [/a/, {}, false]);
}

const workloads = {
  suite: suitePairs(['tests.js']),
  json: [[json, copy(json), true]],
  objects: [[objects, copy(objects), true]],
  dates: [[dates, dates.map((d) => new Date(d.getTime())), true]],
  typesDiffer,
};

const files = {'': 'index.js', es6: 'es6/index.js', react: 'react.js', es6React: 'es6/react.js'};

module.exports = {};
for (const [name, pairs] of Object.entries(workloads)) {
  for (const [prefix, file] of Object.entries(files)) {
    const es6 = file.startsWith('es6/');
    module.exports[prefix ? prefix + name[0].toUpperCase() + name.slice(1) : name] = {
      file,
      pairs: es6 && name === 'suite' ? suitePairs(['tests.js', 'es6tests.js']) : pairs,
    };
  }
}
