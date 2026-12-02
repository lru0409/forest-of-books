'use client';

import { useEffect, useState } from 'react';

import type { PostDetail } from '@/lib';
import PostsService from '@/services/posts';
import { useAuthStore } from '@/store/authStore';

type PostState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error' }
  | { status: 'success'; post: PostDetail };

// 노트 하나를 불러온다
export function usePost(entryId: string): PostState {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [state, setState] = useState<PostState>({ status: 'loading' });

  useEffect(() => {
    if (!hasHydrated) return;

    let isStale = false;
    setState({ status: 'loading' });

    PostsService.getPost(entryId, token).then((response) => {
      if (isStale) return;
      if (response.isSuccess) {
        setState({ status: 'success', post: response.data });
      } else {
        setState({ status: response.statusCode === 404 ? 'notFound' : 'error' });
      }
    });

    return () => {
      isStale = true;
    };
  }, [entryId, token, hasHydrated]);

  useEffect(() => {
    if (state.status !== 'success') return;
    void PostsService.recordView(entryId, token);
  }, [state.status, entryId, token]);

  return state;
}
