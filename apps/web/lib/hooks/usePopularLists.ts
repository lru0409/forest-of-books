'use client';

import { useEffect, useState } from 'react';

import { type ApiResponse, type CommunityBook, type CommunityUser } from '@/lib';
import CommunityService from '@/services/community';
import { useAuthStore } from '@/store/authStore';

interface PopularListState<T> {
  status: 'loading' | 'success' | 'error';
  items: T[];
}

function usePopularList<T>(fetchItems: () => Promise<ApiResponse<T[]>>, resetKey: string) {
  const [state, setState] = useState<PopularListState<T>>({ status: 'loading', items: [] });

  useEffect(() => {
    let isStale = false;
    setState({ status: 'loading', items: [] });

    fetchItems().then((response) => {
      if (isStale) return;
      setState(
        response.isSuccess
          ? { status: 'success', items: response.data }
          : { status: 'error', items: [] },
      );
    });

    return () => {
      isStale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  return state;
}

// 인기 책 목록
export function usePopularBooks(limit: number) {
  return usePopularList<CommunityBook>(
    () => CommunityService.getPopularBooks(limit),
    `books:${limit}`,
  );
}

// 추천 유저 목록
export function usePopularUsers(limit: number) {
  const token = useAuthStore((state) => state.token);
  return usePopularList<CommunityUser>(
    () => CommunityService.getPopularUsers(limit, token),
    `users:${limit}:${token ?? ''}`,
  );
}
