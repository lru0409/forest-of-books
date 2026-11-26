'use client';

import { useCallback } from 'react';

import { type FollowUser, useCursorList } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import FollowService from '@/services/follow';

const PAGE_SIZE = 20;

export function useFollowList(userId: string, mode: 'followers' | 'following') {
  const token = useAuthStore((state) => state.token);
  const fetchPage = mode === 'followers' ? FollowService.getFollowers : FollowService.getFollowing;

  const { items, viewState, isLoadingMore, hasMore, sentinelRef, updateItems } =
    useCursorList<FollowUser>({
      fetchPage: (cursor) => fetchPage(userId, { cursor, limit: PAGE_SIZE }, token),
      resetKey: `${userId}:${mode}:${token ?? ''}`,
    });

  const patchItem = useCallback(
    (patchedUserId: string, isFollowing: boolean) => {
      updateItems((current) =>
        current.map((item) => (item.id === patchedUserId ? { ...item, isFollowing } : item)),
      );
    },
    [updateItems],
  );

  return { items, viewState, isLoadingMore, hasMore, sentinelRef, patchItem };
}
