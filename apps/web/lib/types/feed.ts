import type { FollowUser } from './follow';
import type { Genre } from './book';

export type FeedTab = 'recommended' | 'popular' | 'following' | 'latest';

export interface PostAuthor {
  id: string;
  nickname: string;
  profileImage: string;
  isFollowing: boolean;
}

export interface BookSummary {
  id: string;
  title: string;
  author: string;
  publisher: string | null;
  coverUrl: string | null;
  genre: Genre;
}

export interface PostItem {
  entryId: string;
  user: PostAuthor;
  rating: number | null;
  noteTitle: string | null;
  notePreview: string | null; // 노트 본문 앞부분. 잘렸으면 끝에 '…'가 붙는다.
  createdAt: string;
  likeCount: number;
  viewCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface PostWithBookItem extends PostItem {
  book: BookSummary;
  myLibraryEntryId: string | null; // 조회자 서재에 같은 책이 있으면 그 항목 id
}

export interface PostWithBookPage {
  items: PostWithBookItem[];
  nextCursor: string | null;
}

export interface PostPage {
  items: PostItem[];
  nextCursor: string | null;
}

export interface PostDetail extends PostWithBookItem {
  note: string | null;
  recordCreatedAt: string | null; // 별점·제목·노트가 처음 기록된 시각
}

export interface BookDetail {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  publisher: string | null;
  coverUrl: string | null;
  description?: string | null;
  sourceUrl?: string | null; // 외부 책 페이지 (카카오 검색 url)
  publishedAt: string | null; // YYYY-MM-DD
  publicNoteCount: number;
  averageRating: number | null; // 공개된 노트의 별점 평균
  readingCount: number; // '읽는 중'으로 설정한 서재 항목 수 (비공개 포함)
  completedCount: number; // '다 읽음'으로 설정한 서재 항목 수 (비공개 포함)
  myLibraryEntryId: string | null; // 조회자 서재의 이 책 항목 id (공개 여부 무관)
  myPost: PostItem | null; // 조회자 서재의 이 책 항목이 공개인 경우 그 데이터
}

export interface CommunityBook {
  book: BookSummary;
  noteCount: number;
  likeCount: number;
}

export interface CommunityUser extends FollowUser {
  followerCount: number; // 이 유저를 팔로우하는 사람 수
}

export interface BookmarkItem {
  bookmarkId: string;
  entryId: string;
  createdAt: string; // 저장한 시각
  isAvailable: boolean; // 작성자가 비공개로 전환하면 false
  post: PostWithBookItem | null;
}

export interface BookmarkPage {
  items: BookmarkItem[];
  nextCursor: string | null;
}
