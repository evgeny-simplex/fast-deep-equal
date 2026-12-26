'use strict';

const path = require('path');

const variants = path.resolve(process.argv[2]);
const [base, ...others] = process.argv.slice(3);
const files = ['index.js', 'es6/index.js', 'react.js', 'es6/react.js'];

function WithProto(own) {
  this.own = own;
}
WithProto.prototype.inherited = 'base';
class Point {
  constructor(x) {
    this.x = x;
  }
}
class Id {
  constructor(hex) {
    this.hex = hex;
  }
  toString() {
    return this.hex;
  }
}
class Money {
  constructor(cents) {
    this.cents = cents;
  }
  valueOf() {
    return this.cents;
  }
}
class MyDate extends Date {}

const inputs = [
  ['null', () => null],
  ['undefined', () => undefined],
  ['NaN', () => NaN],
  ['0', () => 0],
  ['-0', () => -0],
  ['"x"', () => 'x'],
  ['[]', () => []],
  ['[1,2]', () => [1, 2]],
  ['[1,[2]]', () => [1, [2]]],
  ['[NaN]', () => [NaN]],
  ['array with extra property', () => Object.assign([1, 2], {extra: 1})],
  ['array-like with constructor Array', () => ({0: 1, 1: 2, length: 2, constructor: Array})],
  ['array with constructor Object', () => Object.assign([1, 2], {constructor: Object})],
  ['{}', () => ({})],
  ['{a:1}', () => ({a: 1})],
  ['{a:1,b:2}', () => ({a: 1, b: 2})],
  ['{b:2,a:1}', () => ({b: 2, a: 1})],
  ['{a:{b:[1]}}', () => ({a: {b: [1]}})],
  ['{a:undefined}', () => ({a: undefined})],
  ['{b:undefined}', () => ({b: undefined})],
  ['null-prototype {a:1}', () => Object.assign(Object.create(null), {a: 1})],
  ['{toString: () => "a"}', () => ({toString: () => 'a'})],
  ['{toString: () => "b"}', () => ({toString: () => 'b'})],
  ['{valueOf: () => 1}', () => ({valueOf: () => 1})],
  ['{toString: "a"}', () => ({toString: 'a'})],
  ['{constructor: {}}', () => ({constructor: {}})],
  ['WithProto(1)', () => new WithProto(1)],
  ['WithProto(1) with own inherited', () => Object.assign(new WithProto(1), {inherited: 'base'})],
  ['Point(1)', () => new Point(1)],
  ['Point(2)', () => new Point(2)],
  ['Id("a")', () => new Id('a')],
  ['Id("b")', () => new Id('b')],
  ['Money(1)', () => new Money(1)],
  ['Money(2)', () => new Money(2)],
  ['Number(1)', () => new Number(1)],
  ['Number(NaN)', () => new Number(NaN)],
  ['String("x")', () => new String('x')],
  ['Boolean(true)', () => new Boolean(true)],
  ['Date(0)', () => new Date(0)],
  ['Date(1)', () => new Date(1)],
  ['invalid Date', () => new Date('x')],
  ['Date(0) with own valueOf', () => Object.assign(new Date(0), {valueOf: () => 5})],
  ['MyDate(0)', () => new MyDate(0)],
  ['/a/', () => /a/],
  ['/a/g', () => /a/g],
  ['/b/', () => /b/],
  ['Map {}', () => new Map()],
  ['Map {1:{a:1}}', () => new Map([[1, {a: 1}]])],
  ['Map {1:{a:2}}', () => new Map([[1, {a: 2}]])],
  ['Map {1:1,2:2}', () => new Map([[1, 1], [2, 2]])],
  ['Map {2:2,1:1}', () => new Map([[2, 2], [1, 1]])],
  ['Map {NaN:1}', () => new Map([[NaN, 1]])],
  ['Set {}', () => new Set()],
  ['Set {1,2}', () => new Set([1, 2])],
  ['Set {2,1}', () => new Set([2, 1])],
  ['Set {1,3}', () => new Set([1, 3])],
  ['Set {NaN}', () => new Set([NaN])],
  ['Set {{a:1}}', () => new Set([{a: 1}])],
  ['Uint8Array [1,2]', () => new Uint8Array([1, 2])],
  ['Uint8Array [1,3]', () => new Uint8Array([1, 3])],
  ['Float64Array [NaN]', () => new Float64Array([NaN])],
  ['Float64Array [0]', () => new Float64Array([0])],
  ['Float64Array [-0]', () => new Float64Array([-0])],
  ['DataView 2', () => new DataView(new ArrayBuffer(2))],
  ['Buffer [1,2]', () => Buffer.from([1, 2])],
  ['WeakMap', () => new WeakMap()],
  ['Promise', () => Promise.resolve(1)],
  ['React element', () => ({$$typeof: Symbol.for('react.element'), type: 'div', props: {}, _owner: {x: 1}})],
  ['React element other owner', () => ({$$typeof: Symbol.for('react.element'), type: 'div', props: {}, _owner: {x: 2}})],
  ['{[Symbol.for("s")]: 1}', () => ({[Symbol.for('s')]: 1})],
  ['{[Symbol.for("s")]: 2}', () => ({[Symbol.for('s')]: 2})],
];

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
    console.log(`## ${variant} ${file}`);
    const thrown = after.filter((r) => r.startsWith('throws')).length;
    console.log(`  ${thrown} pairs throw`);
    if (variant === base) continue;
    const changed = [];
    after.forEach((r, i) => {
      if (r !== before[i]) changed.push(`    ${label(i)}: ${before[i]} -> ${r}`);
    });
    console.log(`  ${changed.length} pairs differ from ${base}`);
    for (const line of changed.slice(0, 100)) console.log(line);
  }
}
