import { describe, expect, it } from 'vitest';

import { dateToYmd, formatYmd, formatRelativeTime, ymdToDate } from './date';

const NOW = new Date('2026-03-10T12:00:00.000Z');

const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('formatRelativeTime', () => {
  it.each([
    ['0초 전', 0, '방금 전'],
    ['59초 전', 59 * SECOND, '방금 전'],
    ['1분 전', MINUTE, '1분 전'],
    ['59분 전', 59 * MINUTE, '59분 전'],
    ['1시간 전', HOUR, '1시간 전'],
    ['23시간 전', 23 * HOUR, '23시간 전'],
    ['1일 전', DAY, '1일 전'],
    ['6일 전', 6 * DAY + 23 * HOUR, '6일 전'],
  ])('%s -> %s', (_name, diff, expected) => {
    expect(formatRelativeTime(ago(diff), NOW)).toBe(expected);
  });

  it('shows the date once a week has passed', () => {
    const iso = ago(7 * DAY);
    const date = new Date(iso);
    const expected = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;

    expect(formatRelativeTime(iso, NOW)).toBe(expected);
  });

  it('treats a time slightly in the future as just now', () => {
    expect(formatRelativeTime(new Date(NOW.getTime() + 5 * SECOND).toISOString(), NOW)).toBe(
      '방금 전',
    );
  });
});

describe('formatYmd', () => {
  it('formats a YYYY-MM-DD date with dots', () => {
    expect(formatYmd('1994-01-01')).toBe('1994.01.01');
  });
});

describe('dateToYmd', () => {
  it('기기 기준 날짜를 YYYY-MM-DD로 바꾼다', () => {
    expect(dateToYmd(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
    expect(dateToYmd(new Date(2026, 11, 2, 23, 59))).toBe('2026-12-02');
  });
});

describe('ymdToDate', () => {
  it('기기 기준 그날 0시로 바꾼다', () => {
    expect(ymdToDate('2026-01-05')).toEqual(new Date(2026, 0, 5));
  });
});
