# fast-deep-equal
The fastest deep equal with ES6 Map, Set and Typed arrays support.

[![build](https://github.com/epoberezkin/fast-deep-equal/actions/workflows/build.yml/badge.svg)](https://github.com/epoberezkin/fast-deep-equal/actions/workflows/build.yml)
[![npm](https://img.shields.io/npm/v/fast-deep-equal.svg)](https://www.npmjs.com/package/fast-deep-equal)
[![npm downloads](https://img.shields.io/npm/dm/fast-deep-equal.svg)](https://www.npmjs.com/package/fast-deep-equal)
[![Coverage Status](https://coveralls.io/repos/github/epoberezkin/fast-deep-equal/badge.svg?branch=master)](https://coveralls.io/github/epoberezkin/fast-deep-equal?branch=master)


## Install

```bash
npm install fast-deep-equal
```


## Features

- ES5 compatible
- works in node.js (8+) and browsers (IE9+)
- checks equality of Date and RegExp objects by value.

ES6 equal (`require('fast-deep-equal/es6')`) also supports:
- Maps
- Sets
- Typed arrays


## Usage

```javascript
var equal = require('fast-deep-equal');
console.log(equal({foo: 'bar'}, {foo: 'bar'})); // true
```

To support ES6 Maps, Sets and Typed arrays equality use:

```javascript
var equal = require('fast-deep-equal/es6');
console.log(equal(Int16Array([1, 2]), Int16Array([1, 2]))); // true
```

To use with React (avoiding the traversal of React elements' _owner
property that contains circular references and is not needed when
comparing the elements - borrowed from [react-fast-compare](https://github.com/FormidableLabs/react-fast-compare)):

```javascript
var equal = require('fast-deep-equal/react');
var equal = require('fast-deep-equal/es6/react');
```


## Performance benchmark

Node.js v26.15.0:

```
fast-deep-equal x 551,342 ops/sec ±1.85% (89 runs sampled)
fast-deep-equal/es6 x 479,279 ops/sec ±1.94% (89 runs sampled)
fast-equals x 612,560 ops/sec ±0.46% (98 runs sampled)
dequal x 401,114 ops/sec ±0.96% (98 runs sampled)
nano-equal x 381,660 ops/sec ±1.89% (92 runs sampled)
shallow-equal-fuzzy x 344,068 ops/sec ±0.65% (94 runs sampled)
underscore.isEqual x 100,674 ops/sec ±0.31% (99 runs sampled)
lodash.isEqual x 92,981 ops/sec ±2.30% (92 runs sampled)
deep-equal x 461 ops/sec ±2.01% (73 runs sampled)
deep-eql x 57,927 ops/sec ±0.39% (91 runs sampled)
ramda.equals x 31,744 ops/sec ±0.54% (97 runs sampled)
util.isDeepStrictEqual x 197,875 ops/sec ±1.82% (94 runs sampled)
assert.deepStrictEqual x 2,098 ops/sec ±1.63% (94 runs sampled)

The fastest is fast-equals
```

To run benchmark (requires node.js 20.19+ or 22.12+):

```bash
npm run benchmark
```

__Please note__: this benchmark runs against the available test cases. To choose the most performant library for your application, it is recommended to benchmark against your data and to NOT expect this benchmark to reflect the performance difference in your application.


## Security contact

To report a security vulnerability, please use GitHub's ["Report a vulnerability"](https://github.com/epoberezkin/fast-deep-equal/security/advisories/new) button on the Security tab of this repository. Please do NOT report security vulnerabilities via GitHub issues.


## License

[MIT](https://github.com/epoberezkin/fast-deep-equal/blob/master/LICENSE)
