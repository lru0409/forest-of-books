export function formatDate(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

// 시각 없는 날짜(YYYY-MM-DD)를 YYYY.MM.DD로 표시한다
export function formatYmd(value: string) {
  return value.replaceAll('-', '.');
}

// Date를 사용자 기기 기준 YYYY-MM-DD로 바꾼다
export function dateToYmd(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// YYYY-MM-DD를 사용자 기기 기준 그날 0시 Date로 바꾼다
export function ymdToDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

// 시각만 표시한다 (오후 3:05)
export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const RELATIVE_TIME_LIMIT_DAYS = 7;

// 일주일 안이면 '방금 전', 'N분 전', 'N시간 전', 'N일 전', 그 이상이면 날짜로 표시한다
export function formatRelativeTime(iso: string, now: Date = new Date()) {
  const diff = now.getTime() - new Date(iso).getTime();

  if (diff < MINUTE_MS) return '방금 전';
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)}분 전`;
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)}시간 전`;
  if (diff < RELATIVE_TIME_LIMIT_DAYS * DAY_MS) return `${Math.floor(diff / DAY_MS)}일 전`;
  return formatDate(iso);
}
