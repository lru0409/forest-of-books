'use client';

import { useCallback, useRef, useState } from 'react';

import { type ReadingStatus } from '@/lib';

const DRAFT_SAVE_DELAY_MS = 1000;

export interface NoteDraft {
  noteTitle: string;
  rating: number | null;
  note: string | null;
  status: ReadingStatus;
  color: string;
  savedAt: string;
}

export type NoteDraftContent = Omit<NoteDraft, 'savedAt'>;

export type DraftSaveState =
  | { status: 'idle' } // 아직 임시저장할 변경없음
  | { status: 'saved'; savedAt: string } // 마지막 변경까지 저장됨
  | { status: 'failed' }; // 저장소에 쓰지 못함

export function useNoteDraft(entryId: string) {
  const storageKey = `note-draft:${entryId}`;
  const [saveState, setSaveState] = useState<DraftSaveState>({ status: 'idle' });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<NoteDraftContent | null>(null); // 디바운스 대기 중인 내용. 나가기 직전에 flush로 바로 쓴다

  const cancelPending = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    pendingRef.current = null;
  };

  const write = useCallback(
    (content: NoteDraftContent) => {
      const draft: NoteDraft = { ...content, savedAt: new Date().toISOString() };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(draft));
        setSaveState({ status: 'saved', savedAt: draft.savedAt });
        return true;
      } catch {
        setSaveState({ status: 'failed' });
        return false;
      }
    },
    [storageKey],
  );

  const load = useCallback((): NoteDraft | null => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      return stored ? (JSON.parse(stored) as NoteDraft) : null;
    } catch {
      return null;
    }
  }, [storageKey]);

  const save = useCallback(
    (content: NoteDraftContent) => {
      cancelPending();
      pendingRef.current = content;
      timerRef.current = setTimeout(() => {
        pendingRef.current = null;
        write(content);
      }, DRAFT_SAVE_DELAY_MS);
    },
    [write],
  );

  // 기다리는 내용이 있으면 바로 저장한다.
  const flush = useCallback(() => {
    const content = pendingRef.current;
    if (!content) return saveState.status === 'saved';
    cancelPending();
    return write(content);
  }, [saveState.status, write]);

  const clear = useCallback(() => {
    cancelPending();
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // 무시
    }
    setSaveState({ status: 'idle' });
  }, [storageKey]);

  return { load, save, flush, clear, saveState };
}
