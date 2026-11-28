'use client';

import { MessageSquareText, TriangleAlert } from 'lucide-react';

import { NoteCard, Spinner, StatusNotice } from '@/components/common';
import { FEED_EMPTY_MESSAGES, type FeedTab, useCursorList } from '@/lib';
import FeedService from '@/services/feed';
import { useAuthStore } from '@/store/authStore';

const PAGE_SIZE = 20;

interface FeedListProps {
  tab: FeedTab;
}

export function FeedList({ tab }: FeedListProps) {
  const token = useAuthStore((state) => state.token);
  const { items, viewState, isLoadingMore, hasMore, sentinelRef } = useCursorList({
    fetchPage: (cursor) => FeedService.getFeed(tab, { cursor, limit: PAGE_SIZE }, token),
    resetKey: `${tab}:${token ?? ''}`,
  });

  if (viewState === 'loading') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<Spinner className="text-primary size-10" />}
        title="피드를 불러오는 중이에요"
      />
    );
  }

  if (viewState === 'error') {
    return (
      <StatusNotice
        className="flex-1"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="피드를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
      />
    );
  }

  if (viewState === 'empty') {
    return (
      <StatusNotice
        className="flex-1"
        icon={
          <MessageSquareText
            className="text-primary size-14"
            strokeWidth={1.4}
            aria-hidden="true"
          />
        }
        title={FEED_EMPTY_MESSAGES[tab].title}
        description={FEED_EMPTY_MESSAGES[tab].description}
      />
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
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
