import { toDateOnly } from './date';

describe('toDateOnly', () => {
  it('UTC 자정 Date를 YYYY-MM-DD로 변환', () => {
    expect(toDateOnly(new Date('1994-01-01T00:00:00.000Z'))).toBe('1994-01-01');
  });

  it('null은 그대로 null', () => {
    expect(toDateOnly(null)).toBeNull();
  });
});
