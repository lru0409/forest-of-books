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

export interface CommunityBook {
  book: FeedItemBook;
  noteCount: number;
  likeCount: number;
}

export interface CommunityUser extends FollowUser {
  followerCount: number; // 이 유저를 팔로우하는 사람 수
}
