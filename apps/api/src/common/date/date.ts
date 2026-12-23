// Date를 시각 없는 날짜 문자열 'YYYY-MM-DD'로 반환
export function toDateOnly(date: Date | null): string | null {
  return date === null ? null : date.toISOString().slice(0, 10);
}
