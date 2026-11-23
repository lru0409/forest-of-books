'use client';

import { useCallback } from 'react';

import { useAuthStore } from '@/store/authStore';
import PostsService from '@/services/posts';

import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useOptimisticToggle } from '@/lib/hooks/useOptimisticToggle';

interface UsePostLikeToggleOptions {
  entryId: string;
  initialIsLiked: boolean;
  initialLikeCount: number;
}

export function usePostLikeToggle({
  entryId,
  initialIsLiked,
  initialLikeCount,
}: UsePostLikeToggleOptions) {
  const token = useAuthStore((state) => state.token);
  const { showLoginRequired, showActionFailed, showUnavailableNote } = useCommonDialog();

  const onError = useCallback(
    ({ statusCode }: { statusCode: number }) => {
      if (statusCode === 404) showUnavailableNote();
      else showActionFailed('좋아요');
    },
    [showUnavailableNote, showActionFailed],
  );

  const {
    value: isLiked,
    isPending,
    toggle,
  } = useOptimisticToggle({
    initialValue: initialIsLiked,
    onError,
  });

  const toggleLike = () => {
    if (!token) {
      showLoginRequired();
      return;
    }
    void toggle((next) =>
      next ? PostsService.like(entryId, token) : PostsService.unlike(entryId, token),
    );
  };

  // 서버에서 받은 개수에 내가 처음과 달라진 만큼(+1, -1)만 반영한다
  const likeCount = (() => {
    if (isLiked === initialIsLiked) return initialLikeCount;
    return isLiked ? initialLikeCount + 1 : initialLikeCount - 1;
  })();

  return { isLiked, likeCount, isPending, toggleLike };
}
