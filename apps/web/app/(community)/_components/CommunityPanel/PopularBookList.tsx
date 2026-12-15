import Link from 'next/link';
import { Heart, PenLine } from 'lucide-react';

import { BookCover } from '@/components/common';
import { type CommunityBook, formatCount } from '@/lib';

// 패널용 인기 책 목록
export function PopularBookList({ items }: { items: CommunityBook[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.book.id}>
          <PopularBookItem item={item} />
        </li>
      ))}
    </ul>
  );
}

function PopularBookItem({ item }: { item: CommunityBook }) {
  const { book, noteCount, likeCount } = item;

  return (
    <Link
      href={`/books/${book.id}`}
      className="hover:bg-primary/5 focus-visible:ring-ring/50 -mx-2 flex h-18 items-center gap-3 rounded-xl px-2 transition-colors outline-none focus-visible:ring-3"
    >
      <BookCover coverUrl={book.coverUrl} title={book.title} size="sm" className="shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-primary truncate font-serif text-[15px] leading-snug font-bold">
          {book.title}
        </p>
        <p className="text-secondary line-clamp-1 text-xs">{book.author}</p>
        <p className="text-primary/60 flex items-center gap-2.5 text-xs tabular-nums">
          <span className="flex items-center gap-1">
            <PenLine className="size-3" aria-hidden="true" />
            <span className="sr-only">공개 노트</span>
            {formatCount(noteCount, { compact: true })}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="size-3" aria-hidden="true" />
            <span className="sr-only">노트 좋아요</span>
            {formatCount(likeCount, { compact: true })}
          </span>
        </p>
      </div>
    </Link>
  );
}
