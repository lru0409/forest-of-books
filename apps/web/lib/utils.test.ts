import { describe, expect, it } from 'vitest';

import { buildQueryString, formatCount } from './utils';

describe('buildQueryString', () => {
  it('joins defined params', () => {
    expect(buildQueryString({ tab: 'popular', limit: 20 })).toBe('tab=popular&limit=20');
  });

  it('skips undefined and empty values', () => {
    expect(buildQueryString({ tab: 'latest', cursor: undefined, limit: undefined, q: '' })).toBe(
      'tab=latest',
    );
  });

  it('keeps zero and encodes special characters', () => {
    expect(buildQueryString({ page: 0, cursor: 'a b&c' })).toBe('page=0&cursor=a+b%26c');
  });

  it('returns an empty string when there is nothing to send', () => {
    expect(buildQueryString({ cursor: undefined })).toBe('');
  });
});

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
