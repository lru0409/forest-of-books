'use client';

import { useEffect, useState } from 'react';

import {
  type ApiResponse,
  type CommunityBook,
  type CommunityUser,
  type RequestStatus,
} from '@/lib';
import CommunityService from '@/services/community';
import { useAuthStore } from '@/store/authStore';

interface PopularListState<T> {
  status: RequestStatus;
  items: T[];
}

interface UsePopularListOptions {
  enabled?: boolean; // false면 불러오지 않고 idle 상태로 기다린다
}

function usePopularList<T>(
  fetchItems: () => Promise<ApiResponse<T[]>>,
  resetKey: string,
  { enabled = true }: UsePopularListOptions = {},
) {
  const [state, setState] = useState<PopularListState<T>>({
    status: enabled ? 'loading' : 'idle',
    items: [],
  });

  useEffect(() => {
    if (!enabled) return;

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
  }, [resetKey, enabled]);

  return state;
}

// 인기 책 목록
export function usePopularBooks(limit: number, options?: UsePopularListOptions) {
  return usePopularList<CommunityBook>(
    () => CommunityService.getPopularBooks(limit),
    `books:${limit}`,
    options,
  );
}

// 추천 유저 목록
export function usePopularUsers(limit: number, options?: UsePopularListOptions) {
  const token = useAuthStore((state) => state.token);
  return usePopularList<CommunityUser>(
    () => CommunityService.getPopularUsers(limit, token),
    `users:${limit}:${token ?? ''}`,
    options,
  );
}
