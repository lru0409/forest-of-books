'use client';

import Link from 'next/link';

import {
  type PostWithBookItem,
  type BookSummary,
  type PostAuthor,
  type PostItem,
  GENRE_LABELS,
  formatRelativeTime,
} from '@/lib';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

import { Avatar } from './Avatar';
import { BookCover } from './BookCover';
import { FollowButton } from './FollowButton';
import { NoteActions } from './NoteActions';
import { RatingStars } from './RatingStars';

interface NoteCardProps {
  item: PostItem | PostWithBookItem; // 책 정보가 있으면(PostWithBookItem) 책 블록을 보여준다
  className?: string;
}

export function NoteCard({ item, className }: NoteCardProps) {
  const { entryId, user, rating, noteTitle, notePreview, createdAt } = item;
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
        className="focus-visible:ring-ring/50 absolute inset-0 rounded-2xl outline-none focus-visible:ring-3"
      />

      <NoteCardHeader user={user} createdAt={createdAt} />

      {/* 책 블록이 없으면 별점이 기댈 곳이 없어서 감상 맨 위로 올린다 */}
      {!book && rating !== null && <RatingStars value={rating} size="sm" />}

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

      {book && <NoteCardBook book={book} rating={rating} />}
      <NoteActions item={item} />
    </article>
  );
}

function NoteCardBook({ book, rating }: { book: BookSummary; rating: number | null }) {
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
        <p className="text-secondary line-clamp-1 text-xs">
          {book.author} / {GENRE_LABELS[book.genre]}
        </p>
        {rating !== null && <RatingStars value={rating} size="compact" />}
      </div>
    </Link>
  );
}

interface NoteCardHeaderProps {
  user: PostAuthor;
  createdAt: string;
}

// 작성자와 작성 시각, 팔로우 버튼
function NoteCardHeader({ user, createdAt }: NoteCardHeaderProps) {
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
        <time
          dateTime={createdAt}
          suppressHydrationWarning
          className="text-secondary shrink-0 text-xs"
        >
          {formatRelativeTime(createdAt)}
        </time>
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
