import Link from 'next/link';

import { type FeedItem, type FeedItemBook, GENRE_LABELS } from '@/lib';
import { cn } from '@/lib/utils';

import { BookCover } from '../BookCover';
import { RatingStars } from '../RatingStars';
import { NoteCardActions } from './NoteCardActions';
import { NoteCardHeader } from './NoteCardHeader';

interface NoteCardProps {
  item: FeedItem;
  className?: string;
}

export function NoteCard({ item, className }: NoteCardProps) {
  const { entryId, user, book, rating, comment, notePreview, createdAt } = item;

  return (
    <article
      className={cn(
        'border-primary/10 relative flex flex-col gap-4 rounded-2xl border bg-white p-5',
        className,
      )}
    >
      <Link
        href={`/posts/${entryId}`}
        aria-label={`${user.nickname}님의 ${book.title} 노트 보기`}
        className="focus-visible:ring-ring/50 absolute inset-0 rounded-2xl outline-none focus-visible:ring-3"
      />

      <NoteCardHeader user={user} createdAt={createdAt} />

      {(comment || notePreview) && (
        <div className="flex flex-col gap-2.5 font-serif">
          {comment && (
            <p className="text-primary text-lg leading-snug font-bold break-keep sm:text-xl">
              {comment}
            </p>
          )}
          {notePreview && (
            <p className="text-primary/80 line-clamp-4 text-[15px] leading-[1.8] whitespace-pre-wrap">
              {notePreview}
            </p>
          )}
        </div>
      )}

      <NoteCardBook book={book} rating={rating} />
      <NoteCardActions item={item} />
    </article>
  );
}

function NoteCardBook({ book, rating }: { book: FeedItemBook; rating: number | null }) {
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
