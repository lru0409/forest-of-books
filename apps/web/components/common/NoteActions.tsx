'use client';

import Link from 'next/link';
import { BookOpen, Eye, PenLine } from 'lucide-react';

import { type FeedItem, cn, formatCount } from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { usePostBookmarkToggle } from '@/lib/hooks/usePostBookmarkToggle';
import { usePostLikeToggle } from '@/lib/hooks/usePostLikeToggle';
import { useAuthStore } from '@/store/authStore';

import { BookmarkButton } from './BookmarkButton';
import { LikeButton } from './LikeButton';

interface NoteActionsProps {
  item: FeedItem;
  className?: string;
}

// 노트 카드와 노트 상세가 함께 쓰는 좋아요, 조회수, 저장, 그리고 내 노트 쓰기/보기 링크
export function NoteActions({ item, className }: NoteActionsProps) {
  const { entryId, book, myLibraryEntryId } = item;
  const token = useAuthStore((state) => state.token);
  const { showLoginRequired } = useCommonDialog();
  const {
    isLiked,
    likeCount,
    isPending: isLikePending,
    toggleLike,
  } = usePostLikeToggle({
    entryId,
    initialIsLiked: item.isLiked,
    initialLikeCount: item.likeCount,
  });
  const {
    isBookmarked,
    isPending: isBookmarkPending,
    toggleBookmark,
  } = usePostBookmarkToggle({ entryId, initialIsBookmarked: item.isBookmarked });
  const noteHref = myLibraryEntryId
    ? `/notes?item=${myLibraryEntryId}`
    : `/notes/add?bookId=${book.id}`;
  const noteLabel = myLibraryEntryId ? '내 노트 보기' : '내 노트 쓰기';

  return (
    <footer
      className={cn('border-primary/8 flex items-center gap-3 border-t pt-3 sm:gap-4', className)}
    >
      <LikeButton
        isLiked={isLiked}
        likeCount={likeCount}
        isPending={isLikePending}
        onToggle={toggleLike}
        className="relative z-10"
      />
      <span
        className="text-primary/50 flex items-center gap-1.5 text-sm tabular-nums"
        aria-label={`조회수 ${formatCount(item.viewCount)}`}
      >
        <Eye className="size-[18px]" aria-hidden="true" />
        <span aria-hidden="true">{formatCount(item.viewCount)}</span>
      </span>
      <BookmarkButton
        isBookmarked={isBookmarked}
        isPending={isBookmarkPending}
        onToggle={toggleBookmark}
        className="relative z-10"
      />

      <Link
        href={noteHref}
        aria-label={noteLabel}
        onClick={(e) => {
          if (token) return;
          e.preventDefault();
          showLoginRequired(noteHref);
        }}
        className="text-primary hover:bg-primary/5 focus-visible:ring-ring/50 relative z-10 -mr-2 ml-auto flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-3"
      >
        {myLibraryEntryId ? (
          <BookOpen className="size-4" aria-hidden="true" />
        ) : (
          <PenLine className="size-4" aria-hidden="true" />
        )}
        <span aria-hidden="true">
          내 노트<span className="hidden sm:inline">{myLibraryEntryId ? ' 보기' : ' 쓰기'}</span>
        </span>
      </Link>
    </footer>
  );
}
