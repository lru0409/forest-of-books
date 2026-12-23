import { dateToYmd, toDateOnly, ymdToDate } from './date';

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

describe('toDateOnly', () => {
  it('시각을 버리고 UTC 자정으로 변환', () => {
    expect(toDateOnly(new Date('2026-03-04T23:59:59.999Z'))).toEqual(
      new Date('2026-03-04T00:00:00.000Z'),
    );
  });

  it('한국 날짜가 아닌 UTC 날짜를 기준으로 함', () => {
    expect(toDateOnly(new Date('2026-03-05T08:59:00+09:00'))).toEqual(
      new Date('2026-03-04T00:00:00.000Z'),
    );
  });
});
