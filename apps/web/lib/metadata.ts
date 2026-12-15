import type { Metadata } from 'next';

import { API_URL } from './constants/api';

export const SITE_NAME = '책의 숲';
export const SITE_DESCRIPTION = '책을 좋아하는 사람들이 독서 경험을 기록하고 교류하는 플랫폼';
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;
const DEFAULT_OG_IMAGE = '/images/og-default.png';
const DESCRIPTION_MAX_LENGTH = 120;

interface OpenGraphInput {
  title?: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article' | 'profile';
}

// 하위 페이지의 openGraph는 상위 값을 통째로 덮어쓰므로 공통 값(사이트명, 기본 이미지)을 매번 함께 채운다
export function buildOpenGraph({
  title,
  description,
  image,
  type = 'website',
}: OpenGraphInput = {}): Metadata['openGraph'] {
  return {
    type,
    siteName: SITE_NAME,
    locale: 'ko_KR',
    title: title ? `${title} | ${SITE_NAME}` : SITE_NAME,
    description: description || SITE_DESCRIPTION,
    images: [image || DEFAULT_OG_IMAGE],
  };
}

// 고정 페이지용: 탭 제목과 공유 미리보기 제목을 함께 지정
export function buildPageMetadata(title: string): Metadata {
  return {
    title: { default: title, template: TITLE_TEMPLATE },
    openGraph: buildOpenGraph({ title }),
  };
}

export function truncateDescription(text: string | null | undefined): string | undefined {
  const normalized = text?.replace(/\s+/g, ' ').trim();
  if (!normalized) return undefined;
  return normalized.length > DESCRIPTION_MAX_LENGTH
    ? `${normalized.slice(0, DESCRIPTION_MAX_LENGTH)}…`
    : normalized;
}

interface FetchPublicDataOptions {
  // 공개 여부가 바뀌는 데이터(노트)는 캐시하면 비공개 전환 뒤에도 내용이 남으므로 매번 새로 조회
  noStore?: boolean;
}

// generateMetadata에서 쓰는 비로그인 조회
export async function fetchPublicData<T>(
  path: string,
  { noStore = false }: FetchPublicDataOptions = {},
): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...(noStore ? { cache: 'no-store' } : { next: { revalidate: 60 } }),
      signal: AbortSignal.timeout(3_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
