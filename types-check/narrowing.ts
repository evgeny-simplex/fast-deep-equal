import equal = require('../react');

interface Props {
  value: number;
}

export function changed(prev: Props, next: Props): number {
  if (!equal(prev, next)) return prev.value;
  return 0;
}

export function earlyReturn(prev: Props, next: Props): number {
  if (equal(prev, next)) return 0;
  return prev.value;
}

export function property(prev: {props: Props}, next: {props: Props}): number {
  if (!equal(prev.props, next.props)) return prev.props.value;
  return 0;
}

export function differentTypes(a: string, b: number): number {
  if (equal(a, b)) return a.length;
  return 0;
}

export function sameValue(a: string[], b: string[]): string[] {
  const c = equal(a, b) ? a : b;
  return c;
}
