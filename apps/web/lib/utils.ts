import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseFilterParam<T extends string>(
  value: string | null,
  validValues: readonly T[],
): T[] {
  if (!value) return [...validValues];
  const values = value.split(',').filter((item): item is T => validValues.includes(item as T));
  return values.length > 0 ? values : [...validValues];
}

export function buildQueryString(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    searchParams.set(key, String(value));
  }
  return searchParams.toString();
}

// 별점을 항상 소수 한 자리로 표시한다 (4 -> 4.0, 3.75 -> 3.8)
export function formatRatingLabel(value: number) {
  return value.toFixed(1);
}

const compactCountFormatter = new Intl.NumberFormat('ko-KR', {
  notation: 'compact',
  roundingMode: 'trunc',
});

interface FormatCountOptions {
  compact?: boolean; // true면 큰 수를 줄여서 표시 (1280 -> 1.2천, 12345 -> 1.2만)
}

export function formatCount(value: number, { compact = false }: FormatCountOptions = {}) {
  const count = Math.max(0, value);
  return compact ? compactCountFormatter.format(count) : count.toLocaleString('ko-KR');
}

export function matchRoute(pathname: string, pattern: string) {
  const pathnameSegments = pathname.split('/');
  const patternSegments = pattern.split('/');
  const hasTrailingWildcard = patternSegments.at(-1) === '*';

  const isLengthMatched = hasTrailingWildcard
    ? pathnameSegments.length >= patternSegments.length
    : pathnameSegments.length === patternSegments.length;
  if (!isLengthMatched) return false;

  return patternSegments.every((segment, i) =>
    segment === '*' ? pathnameSegments[i] !== '' : segment === pathnameSegments[i],
  );
}
