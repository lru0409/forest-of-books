import type { BadgeCode } from './badge-rules.constant';

// 노트 내용(독서 상태, 별점, 한줄평, 본문, 공개 여부)이 바뀔 때 판정할 뱃지
export const ENTRY_CONTENT_BADGES: BadgeCode[] = [
  'FIRST_COMPLETE',
  'COMPLETIONIST',
  'REVIEWER',
  'CRITIC',
  'HARSH_CRITIC',
  'NOTE_KEEPER',
  'FIRST_PUBLIC',
];

// 서재에 책을 새로 등록할 때 판정할 뱃지 (등록 권수·장르 구성도 바뀐다)
export const ENTRY_CREATE_BADGES: BadgeCode[] = [
  ...ENTRY_CONTENT_BADGES,
  'AVID_READER',
  'BOOK_WORM',
  'OMNIVORE_READER',
  'PICKY_READER',
];
