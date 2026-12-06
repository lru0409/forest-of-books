'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bookmark, EyeOff, TriangleAlert } from 'lucide-react';

import { NoteCard, Spinner, StatusNotice } from '@/components/common';
import { Container } from '@/components/layout';
import { Button } from '@/components/ui';
import { type BookmarkItem, useCursorList } from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import BookmarksService from '@/services/bookmarks';
import PostsService from '@/services/posts';
import { useAuthStore } from '@/store/authStore';

export default function SavedPage() {
  const token = useAuthStore((state) => state.token);

  return (
    <Container>
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5">
        <h1 className="text-primary font-serif text-2xl font-bold">저장함</h1>
        {token && <SavedList token={token} />}
      </div>
    </Container>
  );
}

const PAGE_SIZE = 20;

function SavedList({ token }: { token: string }) {
  const { items, viewState, isLoadingMore, hasMore, sentinelRef, updateItems } =
    useCursorList<BookmarkItem>({
      fetchPage: (cursor) => BookmarksService.getMyBookmarks({ cursor, limit: PAGE_SIZE }, token),
      resetKey: token,
    });

  if (viewState === 'loading') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<Spinner className="text-primary size-10" />}
        title="저장한 노트를 불러오는 중이에요"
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
        title="저장한 노트를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
      />
    );
  }

  if (viewState === 'empty') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<Bookmark className="text-primary size-14" strokeWidth={1.4} aria-hidden="true" />}
        title="저장한 노트가 없어요"
        description="마음에 드는 노트를 저장해 두고 다시 읽어보세요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">피드 둘러보기</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.bookmarkId}>
            {item.isAvailable && item.post ? (
              <NoteCard item={item.post} />
            ) : (
              <UnavailableSavedCard
                entryId={item.entryId}
                token={token}
                onRemoved={() =>
                  updateItems((current) =>
                    current.filter((bookmark) => bookmark.bookmarkId !== item.bookmarkId),
                  )
                }
              />
            )}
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

// 작성자가 비공개로 전환해서 볼 수 없는 저장 항목의 자리표시. 여기서 저장을 취소할 수 있다
function UnavailableSavedCard({
  entryId,
  token,
  onRemoved,
}: {
  entryId: string;
  token: string;
  onRemoved: () => void;
}) {
  const [isRemoving, setIsRemoving] = useState(false);
  const { showActionFailed } = useCommonDialog();

  const handleRemove = async () => {
    setIsRemoving(true);
    const response = await PostsService.unbookmark(entryId, token);
    setIsRemoving(false);
    if (!response.isSuccess) {
      showActionFailed('저장 취소');
      return;
    }
    onRemoved();
  };

  return (
    <div className="border-primary/25 flex items-center gap-3 rounded-2xl border border-dashed px-5 py-4">
      <EyeOff className="text-primary/50 size-5 shrink-0" aria-hidden="true" />
      <p className="text-primary/70 min-w-0 flex-1 font-serif text-[15px] break-keep">
        작성자가 비공개로 전환한 노트예요.
      </p>
      <Button
        type="button"
        size="sm"
        className="h-8.5 w-19 rounded-lg text-sm"
        disabled={isRemoving}
        isLoading={isRemoving}
        onClick={handleRemove}
      >
        저장 취소
      </Button>
    </div>
  );
}
