import { useEffect, useState } from 'react';

import { type LibraryEntryDetailItem, type ReadingStatus } from '@/lib';

import { type NoteDraft, useNoteDraft } from './useNoteDraft';

export function useNoteForm(entry: LibraryEntryDetailItem) {
  const {
    load: loadDraft,
    save: saveDraft,
    flush: flushDraft,
    clear: clearDraft,
    saveState: draftSaveState,
  } = useNoteDraft(entry.id);

  const [noteTitle, setNoteTitle] = useState(entry.noteTitle ?? '');
  const [rating, setRating] = useState<number | null>(entry.rating);
  const [note, setNote] = useState<string | null>(entry.note);
  const [status, setStatus] = useState<ReadingStatus>(entry.status);
  const [color, setColor] = useState(entry.color);
  const [isDirty, setIsDirty] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<NoteDraft | null>(null);

  // 서버에 저장된 기록보다 나중에 임시저장된 글이 있으면 pendingDraft로 저장
  useEffect(() => {
    const stored = loadDraft();
    if (stored && new Date(stored.savedAt) > new Date(entry.updatedAt)) {
      setPendingDraft(stored);
    }
  }, [loadDraft, entry.updatedAt]);

  useEffect(() => {
    if (!isDirty) return;
    saveDraft({ noteTitle, rating, note, status, color });
  }, [isDirty, noteTitle, rating, note, status, color, saveDraft]);

  // 사용자가 무언가 고치면 pendingDraft는 지운다 (새로 쓰는 내용이 우선)
  const markDirty = () => {
    setIsDirty(true);
    setPendingDraft(null);
  };

  const changeNoteTitle = (value: string) => {
    setNoteTitle(value.replace(/\n/g, ''));
    markDirty();
  };

  const changeRating = (value: number | null) => {
    setRating(value);
    markDirty();
  };

  const changeStatus = (value: ReadingStatus) => {
    setStatus(value);
    markDirty();
  };

  const changeColor = (value: string) => {
    setColor(value);
    markDirty();
  };

  const changeNote = (html: string) => {
    setNote(html);
    markDirty();
  };

  const restoreDraft = () => {
    if (!pendingDraft) return;
    setNoteTitle(pendingDraft.noteTitle);
    setRating(pendingDraft.rating);
    setNote(pendingDraft.note);
    setStatus(pendingDraft.status);
    setColor(pendingDraft.color);
    setPendingDraft(null);
    setIsDirty(true);
  };

  const discardDraft = () => {
    clearDraft();
    setPendingDraft(null);
  };

  return {
    values: { noteTitle, rating, note, status, color },
    changeNoteTitle,
    changeRating,
    changeStatus,
    changeColor,
    changeNote,
    isDirty,
    draft: {
      pending: pendingDraft,
      saveState: draftSaveState,
      flush: flushDraft,
      restore: restoreDraft,
      discard: discardDraft,
      clear: clearDraft,
    },
  };
}
