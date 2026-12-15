'use client';

import Link from 'next/link';
import { Heart, PenLine } from 'lucide-react';

import { BookCover } from '@/components/common';
import { type CommunityBook, formatCount, GENRE_LABELS, usePopularBooks } from '@/lib';
import { RankingBoard } from '../_components/RankingBoard';

const RANKING_LIMIT = 20;

export default function BookRankingPage() {
  const books = usePopularBooks(RANKING_LIMIT);

  return (
    <RankingBoard
      status={books.status}
      items={books.items}
      emptyDescription="최근 30일 동안 공개된 노트가 없어요."
      getKey={(item) => item.book.id}
      renderPodiumItem={(item, rank) => <PodiumBook item={item} rank={rank} />}
      renderRow={(item) => <BookRow item={item} />}
    />
  );
}

function PodiumBook({ item, rank }: { item: CommunityBook; rank: number }) {
  const { book, noteCount, likeCount } = item;

  return (
    <Link
      href={`/books/${book.id}`}
      className="group/book focus-visible:ring-ring/50 flex w-full flex-col items-center gap-2 rounded-md outline-none focus-visible:ring-3"
    >
      <BookCover
        coverUrl={book.coverUrl}
        title={book.title}
        size={rank === 1 ? 'lg' : 'default'}
        className="shadow-md"
      />
      <span className="flex w-full flex-col gap-0.5">
        <span className="text-primary line-clamp-2 font-serif text-[15px] leading-snug font-bold break-keep group-hover/book:underline">
          {book.title}
        </span>
        <span className="text-secondary line-clamp-1 text-xs">{book.author}</span>
      </span>
      <BookStats noteCount={noteCount} likeCount={likeCount} />
    </Link>
  );
}

function BookRow({ item }: { item: CommunityBook }) {
  const { book, noteCount, likeCount } = item;

  return (
    <Link
      href={`/books/${book.id}`}
      className="focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-4 rounded-md outline-none focus-visible:ring-3"
    >
      <BookCover coverUrl={book.coverUrl} title={book.title} size="sm" className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-primary line-clamp-1 font-serif text-base font-bold">{book.title}</p>
        <p className="text-secondary line-clamp-1 text-xs">
          {book.author} / {GENRE_LABELS[book.genre]}
        </p>
      </div>
      <BookStats noteCount={noteCount} likeCount={likeCount} />
    </Link>
  );
}

function BookStats({ noteCount, likeCount }: { noteCount: number; likeCount: number }) {
  return (
    <span className="text-primary/60 flex items-center gap-2.5 text-xs tabular-nums">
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
    </span>
  );
}
