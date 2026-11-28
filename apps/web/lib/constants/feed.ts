import type { FeedTab } from '../types/feed';

export const FEED_TAB_OPTIONS: { value: FeedTab; label: string }[] = [
  { value: 'recommended', label: '추천' },
  { value: 'popular', label: '인기' },
  { value: 'following', label: '팔로잉' },
  { value: 'latest', label: '최신' },
];

export const DEFAULT_FEED_TAB: FeedTab = 'recommended';

// 탭별 빈 피드 안내 문구
export const FEED_EMPTY_MESSAGES: Record<FeedTab, { title: string; description: string }> = {
  recommended: {
    title: '추천할 노트가 아직 없어요',
    description: '관심 장르를 고르거나 마음에 드는 사람을 팔로우해보세요.',
  },
  popular: {
    title: '요즘 인기 있는 노트가 아직 없어요',
    description: '마음에 드는 노트에 좋아요를 눌러보세요.',
  },
  following: {
    title: '팔로우한 사람의 노트가 아직 없어요',
    description: '관심 가는 사람을 팔로우하면 여기에 모여요.',
  },
  latest: {
    title: '아직 공개된 노트가 없어요',
    description: '첫 노트를 공개해보세요.',
  },
};
