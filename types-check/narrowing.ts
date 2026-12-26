import equal = require('../react');

interface Props {
  value: number;
}

export function changed(prev: Props, next: Props): number {
  if (!equal(prev, next)) return prev.value;
  return 0;
}
