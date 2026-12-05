'use client';

import { MessageSquareText, TriangleAlert } from 'lucide-react';

import { NoteCard, Spinner, StatusNotice } from '@/components/common';
import { useCursorList } from '@/lib';
import BooksService from '@/services/books';
import { useAuthStore } from '@/store/authStore';

const PAGE_SIZE = 20;

interface BookNotesListProps {
  bookId: string;
  pinnedEntryId?: string; // 위에 고정한 내 노트, 목록에서 뺀다
}

// 이 책에 대한 공개 노트 목록 (최신순, 무한 스크롤)
export function BookNotesList({ bookId, pinnedEntryId }: BookNotesListProps) {
  const token = useAuthStore((state) => state.token);
  const { items, viewState, isLoadingMore, hasMore, sentinelRef } = useCursorList({
    fetchPage: (cursor) => BooksService.getBookNotes(bookId, { cursor, limit: PAGE_SIZE }, token),
    resetKey: `${bookId}:${token ?? ''}`,
  });
  const visibleItems = pinnedEntryId
    ? items.filter((item) => item.entryId !== pinnedEntryId)
    : items;
  // 고정한 내 노트만 있던 목록은 필터 후 비므로 hook의 empty 대신 남은 개수로 판단한다
  const isEmpty = viewState === 'empty' || (visibleItems.length === 0 && !hasMore);

  if (viewState === 'loading') {
    return (
      <StatusNotice
        className="min-h-60 flex-1"
        icon={<Spinner className="text-primary size-10" />}
        title="노트를 불러오는 중이에요"
      />
    );
  }

  if (viewState === 'error') {
    return (
      <StatusNotice
        className="min-h-60 flex-1"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="노트를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
      />
    );
  }

  if (isEmpty && pinnedEntryId) {
    return (
      <StatusNotice
        size="sm"
        className="min-h-40 flex-1 font-serif"
        icon={
          <MessageSquareText className="text-primary size-8" strokeWidth={1.6} aria-hidden="true" />
        }
        title="아직 다른 사람의 노트가 없어요"
      />
    );
  }

  if (isEmpty) {
    return (
      <StatusNotice
        className="min-h-60 flex-1"
        icon={
          <MessageSquareText
            className="text-primary size-14"
            strokeWidth={1.4}
            aria-hidden="true"
          />
        }
        title="아직 공개된 노트가 없어요"
        description="이 책의 첫 번째 노트를 남겨보세요."
      />
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4">
        {visibleItems.map((item) => (
          <li key={item.entryId}>
            <NoteCard item={item} />
          </li>
        ))}
      </ul>
      {hasMore && (
        <div ref={sentinelRef} className="flex items-center justify-center gap-1.5 py-6">
          {isLoadingMore && (
            <>
              <Spinner className="text-primary size-5" strokeWidth={4} />
              <p className="text-primary text-sm">불러오는 중...</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
