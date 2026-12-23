'use client';

import Link from 'next/link';
import { BookOpen, Eye, PenLine, Pin } from 'lucide-react';

import { type PostWithBookItem, type PostItem, cn, formatCount } from '@/lib';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyNoteLink } from '@/lib/hooks/useMyNoteLink';
import { BookmarkButton } from './BookmarkButton';
import { LikeButton } from './LikeButton';
import { ShareButton } from './ShareButton';
import { usePostBookmarkToggle } from './usePostBookmarkToggle';
import { usePostLikeToggle } from './usePostLikeToggle';

interface NoteActionsProps {
  item: PostItem | PostWithBookItem; // 내 노트 쓰기/보기 링크는 책 정보가 있는 PostWithBookItem일 때만 붙음
  className?: string;
}

// 노트 카드와 노트 상세가 함께 쓰는 좋아요, 조회수, 저장, 공유, 그리고 내 노트 쓰기/보기 링크
export function NoteActions({ item, className }: NoteActionsProps) {
  const { entryId } = item;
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
        title={`조회수 ${formatCount(item.viewCount)}`}
      >
        <Eye className="size-[18px]" aria-hidden="true" />
        <span aria-hidden="true">{formatCount(item.viewCount, { compact: true })}</span>
      </span>
      <BookmarkButton
        isBookmarked={isBookmarked}
        isPending={isBookmarkPending}
        onToggle={toggleBookmark}
        className="relative z-10"
      />
      <ShareButton
        entryId={entryId}
        nickname={item.user.nickname}
        bookTitle={'book' in item ? item.book.title : undefined}
        text={item.noteTitle}
        className="relative z-10"
      />

      {'book' in item && <MyNoteLink item={item} />}
    </footer>
  );
}

function MyNoteLink({ item }: { item: PostWithBookItem }) {
  const myNote = useMyNoteLink({ bookId: item.book.id, myLibraryEntryId: item.myLibraryEntryId });
  const isMine = item.entryId === item.myLibraryEntryId;
  const label = isMine ? '내 노트' : myNote.hasNote ? '내 노트 보기' : '내 노트 쓰기';

  return (
    <Link
      href={myNote.href}
      aria-label={label}
      onClick={myNote.onClick}
      className="text-primary hover:bg-primary/5 focus-visible:ring-ring/50 relative z-10 -mr-2 ml-auto flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-3"
    >
      {isMine ? (
        <Pin className="size-4" aria-hidden="true" />
      ) : myNote.hasNote ? (
        <BookOpen className="size-4" aria-hidden="true" />
      ) : (
        <PenLine className="size-4" aria-hidden="true" />
      )}
      <span aria-hidden="true">
        내 노트
        {!isMine && <span className="hidden sm:inline">{myNote.hasNote ? ' 보기' : ' 쓰기'}</span>}
      </span>
    </Link>
  );
}

interface NoteActionsSkeletonProps {
  hasBook?: boolean; // 책 정보가 있으면 오른쪽에 내 노트 링크 자리도 둔다
  className?: string;
}

export function NoteActionsSkeleton({ hasBook = true, className }: NoteActionsSkeletonProps) {
  return (
    <div
      className={cn('border-primary/8 flex items-center gap-3 border-t pt-3 sm:gap-4', className)}
    >
      <div className="flex h-7 items-center gap-3 sm:gap-4">
        <Skeleton className="h-4.5 w-8" />
        <Skeleton className="h-4.5 w-8" />
        <Skeleton className="size-4.5" />
        <Skeleton className="size-4.5" />
      </div>
      {hasBook && <Skeleton className="ml-auto h-4 w-20" />}
    </div>
  );
}
