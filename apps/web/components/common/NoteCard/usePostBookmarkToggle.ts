'use client';

import { useCallback } from 'react';

import { useAuthStore } from '@/store/authStore';
import PostsService from '@/services/posts';

import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useOptimisticToggle } from '@/lib/hooks/useOptimisticToggle';

interface UsePostBookmarkToggleOptions {
  entryId: string;
  initialIsBookmarked: boolean;
}

export function usePostBookmarkToggle({
  entryId,
  initialIsBookmarked,
}: UsePostBookmarkToggleOptions) {
  const token = useAuthStore((state) => state.token);
  const { showLoginRequired, showActionFailed, showUnavailableNote } = useCommonDialog();

  const onError = useCallback(
    ({ statusCode, next }: { statusCode: number; next: boolean }) => {
      if (statusCode === 404) showUnavailableNote();
      else showActionFailed(next ? '저장' : '저장 취소');
    },
    [showUnavailableNote, showActionFailed],
  );

  const {
    value: isBookmarked,
    isPending,
    toggle,
  } = useOptimisticToggle({
    initialValue: initialIsBookmarked,
    onError,
  });

  const toggleBookmark = () => {
    if (!token) {
      showLoginRequired();
      return;
    }
    void toggle((next) =>
      next ? PostsService.bookmark(entryId, token) : PostsService.unbookmark(entryId, token),
    );
  };

  return { isBookmarked, isPending, toggleBookmark };
}
