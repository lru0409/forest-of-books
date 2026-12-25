'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';

import { type LibraryEntryDetailItem } from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { Spinner, StatusNotice } from '@/components/common';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/layout';
import { useDialog } from '@/context/dialog';
import { useAuthStore } from '@/store/authStore';
import LibraryService from '@/services/library';
import { BookInfo, BookInfoSkeleton } from './_components/BookInfo';
import { DraftBanner } from './_components/DraftBanner';
import { NoteEditor, NoteEditorSkeleton } from './_components/NoteEditor';
import { RatingInput, RatingInputSkeleton } from './_components/RatingInput';
import { SaveStatus } from './_components/SaveStatus';
import { WriteLayout } from './_components/WriteLayout';
import { COMMENT_MAX_LENGTH, NOTE_HTML_MAX_LENGTH } from './constants';
import { useLibraryEntry } from './_hooks/useLibraryEntry';
import { useNoteForm } from './_hooks/useNoteForm';

export default function NoteWritePage() {
  const { entryId } = useParams<{ entryId: string }>();
  const router = useRouter();
  const { state, reload } = useLibraryEntry(entryId);

  if (state.status !== 'success') {
    return (
      <WriteLayout onExit={() => router.push(`/notes?item=${entryId}`)}>
        {state.status === 'loading' ? (
          <NoteWriteFormSkeleton />
        ) : (
          <StatusNotice
            className="flex-1"
            icon={
              <TriangleAlert
                className="text-primary size-14"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            }
            title="기록을 불러오지 못했어요"
            description="잠시 후 다시 시도해주세요."
            action={
              <Button size="sm" className="px-3.5 py-1.5" onClick={reload}>
                다시 시도
              </Button>
            }
          />
        )}
      </WriteLayout>
    );
  }

  return <NoteWriteForm entry={state.entry} />;
}

function NoteWriteForm({ entry }: { entry: LibraryEntryDetailItem }) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const { openDialog, closeDialog } = useDialog();
  const { showActionFailed } = useCommonDialog();

  const form = useNoteForm(entry);
  const { values, draft } = form;

  const [isSaving, setIsSaving] = useState(false);
  // 임시저장을 불러올 때 올려서 에디터를 새로 만든다 (에디터는 처음 만들 때만 initialContent를 읽음)
  const [editorKey, setEditorKey] = useState(0);

  const handleExit = () => {
    if (!form.isDirty) {
      router.push(`/notes?item=${entry.id}`);
      return;
    }
    const isDraftKept = draft.flush();
    openDialog(
      <Modal
        title="작성을 그만둘까요?"
        content={
          isDraftKept
            ? '저장하지 않은 내용은 임시저장돼요.\n다음에 다시 열면 불러올 수 있어요.'
            : '임시저장하지 못해서\n저장하지 않은 내용은 사라져요.'
        }
        buttons={[
          <Button key="cancel" variant="outline" onClick={closeDialog}>
            계속 쓰기
          </Button>,
          <Button
            key="exit"
            onClick={() => {
              closeDialog();
              router.push(`/notes?item=${entry.id}`);
            }}
          >
            나가기
          </Button>,
        ]}
      />,
    );
  };

  const handleSave = async () => {
    if (!token) return;
    // 서버는 태그까지 포함한 HTML 길이로 막는다
    if ((values.note?.length ?? 0) > NOTE_HTML_MAX_LENGTH) {
      openDialog(
        <Modal
          title="저장할 수 없어요"
          content={'서식이 많아 저장할 수 없어요.\n내용을 조금 줄여주세요.'}
          buttons={[
            <Button key="ok" onClick={closeDialog}>
              확인
            </Button>,
          ]}
        />,
      );
      return;
    }

    setIsSaving(true);
    const result = await LibraryService.updateEntry(
      entry.id,
      { ...values, noteTitle: values.noteTitle.trim() || null },
      token,
    );
    setIsSaving(false);

    if (!result.isSuccess) {
      showActionFailed('저장');
      return;
    }
    draft.clear();
    toast.success('기록을 저장했어요');
    router.push(`/notes?item=${entry.id}`);
  };

  return (
    <WriteLayout
      onExit={handleExit}
      actions={
        <>
          <SaveStatus draft={draft.saveState} />
          <Button
            variant="ghost"
            size="sm"
            className="rounded-lg py-1"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <Spinner className="size-4" strokeWidth={2.5} /> : '저장'}
          </Button>
        </>
      }
    >
      <main className="flex flex-1 flex-col pt-6 sm:pt-10">
        {draft.pending && (
          <DraftBanner
            savedAt={draft.pending.savedAt}
            onRestore={() => {
              draft.restore();
              setEditorKey((key) => key + 1);
            }}
            onDiscard={draft.discard}
          />
        )}

        <BookInfo entry={entry} />

        <div className="mt-8 flex items-center gap-3">
          <span className="text-secondary sr-only text-sm font-medium sm:not-sr-only">별점</span>
          <RatingInput rating={values.rating} onChange={form.changeRating} />
        </div>

        <label htmlFor="note-title" className="sr-only">
          제목
        </label>
        <textarea
          id="note-title"
          rows={1}
          value={values.noteTitle}
          maxLength={COMMENT_MAX_LENGTH}
          onChange={(e) => form.changeNoteTitle(e.target.value)}
          placeholder="이 책을 한 줄로 표현한다면?"
          className="text-primary placeholder:text-primary/25 mt-4 field-sizing-content resize-none overflow-hidden bg-transparent font-serif text-[28px] leading-[1.3] font-bold tracking-tight break-keep outline-none sm:text-4xl"
        />

        <div className="mt-6 flex flex-1 flex-col">
          <NoteEditor key={editorKey} initialContent={values.note} onChange={form.changeNote} />
        </div>
      </main>
    </WriteLayout>
  );
}

function NoteWriteFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="기록을 불러오는 중"
      className="flex flex-1 flex-col pt-6 sm:pt-10"
    >
      <BookInfoSkeleton />
      <div className="mt-8">
        <RatingInputSkeleton />
      </div>
      <Skeleton className="animate-shimmer mt-4 h-9 w-4/5 [--shimmer-color:var(--background)] sm:h-12" />
      <div className="mt-6 flex flex-1 flex-col">
        <NoteEditorSkeleton />
      </div>
    </div>
  );
}
