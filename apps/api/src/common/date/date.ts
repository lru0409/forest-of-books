// 시각 없는 날짜(출간일, 읽기 시작일, 완독일)는 'YYYY-MM-DD' 문자열(ymd)로 주고받는다

// DB에서 읽은 Date를 'YYYY-MM-DD'로 반환
export function dateToYmd(date: Date | null): string | null {
  return date === null ? null : date.toISOString().slice(0, 10);
}

// 'YYYY-MM-DD'를 DB에 저장할 Date로 반환
export function ymdToDate(ymd: string | null): Date | null {
  return ymd === null ? null : new Date(`${ymd}T00:00:00.000Z`);
}
