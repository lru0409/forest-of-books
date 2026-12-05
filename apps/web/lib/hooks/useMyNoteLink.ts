'use client';

import type { MouseEvent } from 'react';

import { useAuthStore } from '@/store/authStore';
import { useCommonDialog } from './useCommonDialog';

interface UseMyNoteLinkOptions {
  bookId: string;
  myLibraryEntryId: string | null;
}

// 이 책으로 내 노트 쓰기 / 내 노트 보기 링크
export function useMyNoteLink({ bookId, myLibraryEntryId }: UseMyNoteLinkOptions) {
  const token = useAuthStore((state) => state.token);
  const { showLoginRequired } = useCommonDialog();
  const hasNote = myLibraryEntryId !== null;
  const href = hasNote ? `/notes?item=${myLibraryEntryId}` : `/notes/add?bookId=${bookId}`;

  const onClick = (e: MouseEvent) => {
    if (token) return;
    e.preventDefault();
    showLoginRequired(href);
  };

  return { href, hasNote, onClick };
}
