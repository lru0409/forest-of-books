import type { Genre } from './book';
import type { FollowUser } from './follow';

export type FeedTab = 'recommended' | 'popular' | 'following' | 'latest';

export interface FeedItemUser {
  id: string;
  nickname: string;
  profileImage: string;
  isFollowing: boolean;
}

export interface FeedItemBook {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  genre: Genre;
}

export interface FeedItem {
  entryId: string;
  user: FeedItemUser;
  book: FeedItemBook;
  rating: number | null;
  comment: string | null;
  notePreview: string | null; // 노트 본문 앞부분. 잘렸으면 끝에 '…'가 붙는다.
  createdAt: string;
  likeCount: number;
  viewCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  myLibraryEntryId: string | null; // 조회자 서재에 같은 책이 있으면 그 항목 id
}

export interface FeedPage {
  items: FeedItem[];
  nextCursor: string | null;
}

export interface PostDetail extends FeedItem {
  note: string | null;
}

export interface BookDetail {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  publisher: string | null;
  coverUrl: string | null;
  publicNoteCount: number;
  averageRating: number | null; // 공개된 노트의 별점 평균
  readingCount: number; // '읽는 중'으로 설정한 서재 항목 수 (비공개 포함)
  completedCount: number; // '다 읽음'으로 설정한 서재 항목 수 (비공개 포함)
  myLibraryEntryId: string | null; // 조회자 서재에 이 책이 있으면 그 항목 id
}

export interface CommunityBook {
  book: FeedItemBook;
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
  post: FeedItem | null;
}

export interface BookmarkPage {
  items: BookmarkItem[];
  nextCursor: string | null;
}
