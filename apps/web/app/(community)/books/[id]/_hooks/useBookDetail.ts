'use client';

import { useEffect, useState } from 'react';

import type { BookDetail } from '@/lib';
import BooksService from '@/services/books';
import { useAuthStore } from '@/store/authStore';

type BookDetailState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error' }
  | { status: 'success'; book: BookDetail };

// 책 하나의 정보와 통계를 불러온다
export function useBookDetail(bookId: string): BookDetailState {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [state, setState] = useState<BookDetailState>({ status: 'loading' });

  useEffect(() => {
    if (!hasHydrated) return;

    let isStale = false;
    setState({ status: 'loading' });

    BooksService.getBookDetail(bookId, token).then((response) => {
      if (isStale) return;
      if (response.isSuccess) {
        setState({ status: 'success', book: response.data });
      } else {
        setState({ status: response.statusCode === 404 ? 'notFound' : 'error' });
      }
    });

    return () => {
      isStale = true;
    };
  }, [bookId, token, hasHydrated]);

  return state;
}
