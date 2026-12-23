'use client';

import Link from 'next/link';

import {
  type PostWithBookItem,
  type BookSummary,
  type PostAuthor,
  type PostItem,
  formatRelativeTime,
} from '@/lib';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/authStore';

import { Avatar } from './Avatar';
import { BookCover } from './BookCover';
import { BookMeta } from './BookMeta';
import { FollowButton } from './FollowButton';
import { NoteActions, NoteActionsSkeleton } from './NoteActions';
import { RatingStars } from './RatingStars';

interface NoteCardProps {
  item: PostItem | PostWithBookItem; // 책 정보가 있으면(PostWithBookItem) 책 블록을 보여준다
  className?: string;
}

export function NoteCard({ item, className }: NoteCardProps) {
  const { entryId, user, rating, noteTitle, notePreview, sharedAt } = item;
  const book = 'book' in item ? item.book : null;

  return (
    <article
      className={cn(
        'border-primary/10 relative flex flex-col gap-4 rounded-2xl border bg-white p-5',
        className,
      )}
    >
      <Link
        href={`/posts/${entryId}`}
        aria-label={
          book ? `${user.nickname}님의 ${book.title} 노트 보기` : `${user.nickname}님의 노트 보기`
        }
        className="hover:bg-primary/3 focus-visible:ring-ring/50 absolute inset-0 rounded-2xl transition-colors outline-none focus-visible:ring-3"
      />

      <NoteCardHeader user={user} sharedAt={sharedAt} />

      {rating !== null && <RatingStars value={rating} size="sm" />}

      {(noteTitle || notePreview) && (
        <div className="flex flex-col gap-2.5 font-serif">
          {noteTitle && (
            <p className="text-primary text-lg leading-snug font-bold break-keep sm:text-xl">
              {noteTitle}
            </p>
          )}
          {notePreview && (
            <p className="text-primary/80 line-clamp-4 text-[15px] leading-[1.8] whitespace-pre-wrap">
              {notePreview}
            </p>
          )}
        </div>
      )}

      {book && <NoteCardBook book={book} />}
      <NoteActions item={item} />
    </article>
  );
}

function NoteCardBook({ book }: { book: BookSummary }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group/book focus-visible:ring-ring/50 bg-primary-foreground/50 hover:bg-primary-foreground relative z-10 flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors outline-none focus-visible:ring-3"
    >
      <BookCover coverUrl={book.coverUrl} title={book.title} size="sm" className="shrink-0" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="line-clamp-1 text-sm font-semibold group-hover/book:underline">
          {book.title}
        </p>
        <BookMeta author={book.author} publisher={book.publisher} className="text-xs" />
      </div>
    </Link>
  );
}

interface NoteCardHeaderProps {
  user: PostAuthor;
  sharedAt: string | null;
}

// 작성자와 공개 시각, 팔로우 버튼
function NoteCardHeader({ user, sharedAt }: NoteCardHeaderProps) {
  const isOwn = useAuthStore((state) => state.user?.id) === user.id;

  return (
    <header className="flex items-center gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <Link
          href={`/profile/${user.id}`}
          className="group/author focus-visible:ring-ring/50 relative z-10 flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3"
        >
          <Avatar
            profileImageUrl={user.profileImage}
            nickname={user.nickname}
            className="border-primary/10 size-8 border shadow-none"
          />
          <span className="truncate text-sm font-semibold group-hover/author:underline">
            {user.nickname}
          </span>
        </Link>
        {sharedAt && (
          <time
            dateTime={sharedAt}
            suppressHydrationWarning
            className="text-secondary shrink-0 text-xs"
          >
            {formatRelativeTime(sharedAt)}
          </time>
        )}
      </div>
      {!isOwn && (
        <FollowButton
          userId={user.id}
          nickname={user.nickname}
          initialIsFollowing={user.isFollowing}
          className="relative z-10"
        />
      )}
    </header>
  );
}

interface NoteCardSkeletonProps {
  hasBook?: boolean; // 책 상세처럼 책 블록이 없는 카드면 false
}

export function NoteCardSkeleton({ hasBook = true }: NoteCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="animate-shimmer border-primary/10 flex flex-col gap-4 rounded-2xl border bg-white p-5"
    >
      <div className="flex items-center gap-2.5">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="ml-auto h-7 w-15" />
      </div>

      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="flex flex-col gap-2.5">
        <Skeleton className="my-1 h-5 w-3/5" />
        <div className="flex flex-col gap-2.5 py-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-4/5" />
        </div>
      </div>

      {hasBook && (
        <div className="bg-primary-foreground/50 flex items-center gap-3 rounded-lg px-3 py-2.5">
          <Skeleton className="h-15 w-10 shrink-0 rounded-sm" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      )}

      <NoteActionsSkeleton hasBook={hasBook} />
    </div>
  );
}
