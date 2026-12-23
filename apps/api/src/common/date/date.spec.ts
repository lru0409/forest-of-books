import { dateToYmd, ymdToDate } from './date';

describe('dateToYmd', () => {
  it('UTC 자정 Date를 YYYY-MM-DD로 변환', () => {
    expect(dateToYmd(new Date('1994-01-01T00:00:00.000Z'))).toBe('1994-01-01');
  });

  it('null은 그대로 null', () => {
    expect(dateToYmd(null)).toBeNull();
  });
});

describe('ymdToDate', () => {
  it('YYYY-MM-DD를 UTC 자정 Date로 변환', () => {
    expect(ymdToDate('1994-01-01')).toEqual(new Date('1994-01-01T00:00:00.000Z'));
  });

  it('null은 그대로 null', () => {
    expect(ymdToDate(null)).toBeNull();
  });
});
