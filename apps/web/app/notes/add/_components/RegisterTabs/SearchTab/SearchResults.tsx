'use client';

import { CircleX, SearchX } from 'lucide-react';

import { BookCover, BookMeta, LoadMoreSentinel, StatusNotice } from '@/components/common';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { type SearchBook, useCursorList } from '@/lib';
import booksService from '@/services/books';

const PAGE_SIZE = 10;

interface SearchResultsProps {
  query: string;
  onSelect: (book: SearchBook) => void;
  onGoToManual: () => void;
}

export function SearchResults({ query, onSelect, onGoToManual }: SearchResultsProps) {
  const { items, viewState, isLoadingMore, hasMore, sentinelRef } = useCursorList<SearchBook>({
    // 검색 API는 page/total 방식이라 다음 page 번호를 커서로 넘긴다
    fetchPage: async (cursor) => {
      const page = cursor ? Number(cursor) : 1;
      const response = await booksService.searchBooks(query, page, PAGE_SIZE);
      if (!response.isSuccess) return response;

      const { items, total } = response.data;
      const nextCursor = page * PAGE_SIZE < total ? String(page + 1) : null;
      return { ...response, data: { items, nextCursor } };
    },
    resetKey: query,
  });

  if (viewState === 'loading') {
    return <SearchResultsSkeleton />;
  }

  if (viewState === 'error') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<SearchX className="text-primary size-12" strokeWidth={2} aria-hidden="true" />}
        title="검색에 실패했어요. 잠시 후 다시 시도해주세요."
      />
    );
  }

  if (viewState === 'empty') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<CircleX className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />}
        title="검색 결과가 없어요."
        description="직접 입력해서 등록해주세요"
        action={
          <Button size="sm" className="mt-2 px-3.5 py-1.5" onClick={onGoToManual}>
            직접 입력하기
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        {items.map((book) => (
          <button
            key={book.id}
            type="button"
            onClick={() => onSelect(book)}
            className="hover:bg-primary/8 flex w-full cursor-pointer items-center gap-4 rounded-lg p-2 text-left transition-colors"
          >
            <BookCover coverUrl={book.coverUrl ?? null} title={book.title} />
            <div className="flex flex-1 flex-col gap-1">
              <span className="line-clamp-2 text-base font-semibold">{book.title}</span>
              <BookMeta
                author={book.author}
                publisher={book.publisher}
                publishedAt={book.publishedAt}
                className="text-sm"
              />
            </div>
          </button>
        ))}
      </div>
      <LoadMoreSentinel ref={sentinelRef} hasMore={hasMore} isLoading={isLoadingMore} />
    </>
  );
}

const SKELETON_COUNT = 6;

function SearchResultsSkeleton() {
  return (
    <div role="status" aria-label="책을 검색하는 중" className="flex flex-col gap-1">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div
          key={index}
          className="animate-shimmer flex items-center gap-4 p-2 [--shimmer-color:var(--background)]"
        >
          <Skeleton className="h-21 w-14 shrink-0 rounded-sm" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
