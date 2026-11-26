'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { ApiResponse } from '../types/api';

interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

interface CursorListState<T> {
  items: T[];
  nextCursor: string | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasFetched: boolean;
  error: boolean;
}

const initialState: CursorListState<never> = {
  items: [],
  nextCursor: null,
  isLoading: true,
  isLoadingMore: false,
  hasFetched: false,
  error: false,
};

type CursorListAction<T> =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; items: T[]; nextCursor: string | null }
  | { type: 'FETCH_ERROR' }
  | { type: 'LOAD_MORE_START' }
  | { type: 'LOAD_MORE_SUCCESS'; items: T[]; nextCursor: string | null }
  | { type: 'LOAD_MORE_ERROR' }
  | { type: 'UPDATE_ITEMS'; updater: (items: T[]) => T[] };

function cursorListReducer<T>(
  state: CursorListState<T>,
  action: CursorListAction<T>,
): CursorListState<T> {
  switch (action.type) {
    case 'FETCH_START':
      return { ...initialState };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        items: action.items,
        nextCursor: action.nextCursor,
        isLoading: false,
        hasFetched: true,
        error: false,
      };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, hasFetched: true, error: true };
    case 'LOAD_MORE_START':
      return { ...state, isLoadingMore: true };
    case 'LOAD_MORE_SUCCESS':
      return {
        ...state,
        items: [...state.items, ...action.items],
        nextCursor: action.nextCursor,
        isLoadingMore: false,
      };
    case 'LOAD_MORE_ERROR':
      return { ...state, isLoadingMore: false };
    case 'UPDATE_ITEMS':
      return { ...state, items: action.updater(state.items) };
    default:
      return state;
  }
}

export type CursorListViewState = 'loading' | 'error' | 'empty' | 'results';

interface UseCursorListOptions<T> {
  fetchPage: (cursor?: string) => Promise<ApiResponse<CursorPage<T>>>;
  resetKey: string; // 바뀌면 첫 페이지부터 다시 불러온다 (탭, 조회 대상, 로그인 상태 등)
}

// 커서 기반 무한 스크롤 목록을 관리한다.
export function useCursorList<T>({ fetchPage, resetKey }: UseCursorListOptions<T>) {
  const [state, dispatch] = useReducer(cursorListReducer<T>, initialState);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0);
  // fetchPage는 매 렌더마다 새로 만들어져도 되도록 ref로 최신 값을 들고 있는다
  const fetchPageRef = useRef(fetchPage);

  const { items, nextCursor, isLoading, isLoadingMore, hasFetched, error } = state;
  const hasMore = hasFetched && !error && nextCursor !== null;

  useEffect(() => {
    fetchPageRef.current = fetchPage;
  });

  useEffect(() => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    const fetchFirstPage = async () => {
      dispatch({ type: 'FETCH_START' });
      const response = await fetchPageRef.current();
      if (requestIdRef.current !== requestId) return;
      if (!response.isSuccess) {
        dispatch({ type: 'FETCH_ERROR' });
      } else {
        dispatch({
          type: 'FETCH_SUCCESS',
          items: response.data.items,
          nextCursor: response.data.nextCursor,
        });
      }
    };

    fetchFirstPage();
  }, [resetKey]);

  const loadMore = useCallback(async () => {
    if (isLoading || isLoadingMore || !hasMore) return;

    const requestId = requestIdRef.current;
    dispatch({ type: 'LOAD_MORE_START' });

    const response = await fetchPageRef.current(nextCursor ?? undefined);
    if (requestIdRef.current !== requestId) return;
    if (response.isSuccess) {
      dispatch({
        type: 'LOAD_MORE_SUCCESS',
        items: response.data.items,
        nextCursor: response.data.nextCursor,
      });
    } else {
      dispatch({ type: 'LOAD_MORE_ERROR' });
    }
  }, [hasMore, isLoading, isLoadingMore, nextCursor]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) loadMore();
    });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const updateItems = useCallback((updater: (items: T[]) => T[]) => {
    dispatch({ type: 'UPDATE_ITEMS', updater });
  }, []);

  const viewState: CursorListViewState = (() => {
    if (isLoading) return 'loading';
    if (error) return 'error';
    if (items.length === 0) return 'empty';
    return 'results';
  })();

  return { items, viewState, isLoadingMore, hasMore, sentinelRef, loadMore, updateItems };
}
