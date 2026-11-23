import { describe, expect, it } from 'vitest';

import { formatCount } from './utils';

describe('formatCount', () => {
  it.each([
    [0, '0'],
    [-1, '0'],
    [999, '999'],
    [1280, '1,280'],
    [15420, '15,420'],
    [1234567, '1,234,567'],
  ])('%d -> %s', (value, expected) => {
    expect(formatCount(value)).toBe(expected);
  });
});
