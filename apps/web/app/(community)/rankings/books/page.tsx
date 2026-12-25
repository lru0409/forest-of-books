'use client';

import Link from 'next/link';
import { Heart, PenLine } from 'lucide-react';

import { BookCover, BookMeta } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, type CommunityBook, formatCount } from '@/lib';
import { usePopularBooks } from '../../_hooks/usePopularLists';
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
      renderPodiumSkeleton={(rank) => <PodiumBookSkeleton rank={rank} />}
      rowSkeleton={<BookRowSkeleton />}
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
        <BookMeta author={book.author} publisher={book.publisher} className="text-xs" />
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
        <BookMeta author={book.author} publisher={book.publisher} className="text-xs" />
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

function PodiumBookSkeleton({ rank }: { rank: number }) {
  return (
    <>
      <Skeleton className={cn('rounded-sm', rank === 1 ? 'h-30 w-20' : 'h-21 w-14')} />
      <Skeleton className="my-0.5 h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="my-0.5 h-3 w-14" />
    </>
  );
}

function BookRowSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-4">
      <Skeleton className="h-15 w-10 shrink-0 rounded-sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
      <Skeleton className="h-3 w-14 shrink-0" />
    </div>
  );
}
