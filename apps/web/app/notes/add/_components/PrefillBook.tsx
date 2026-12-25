'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileXCorner, TriangleAlert } from 'lucide-react';

import { BookColorPicker, BookCover, BookMeta, StatusNotice } from '@/components/common';
import { Modal } from '@/components/layout';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { useDialog } from '@/context/dialog';
import { type BookDetail } from '@/lib';
import { useBookDetail } from '@/lib/hooks/useBookDetail';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import LibraryService from '@/services/library';
import { useAuthStore } from '@/store/authStore';

interface PrefillBookProps {
  bookId: string;
}

// 책 상세 등에서 책을 정해서 넘어왔을 때: 검색 없이 색상만 고르고 등록한다
export function PrefillBook({ bookId }: PrefillBookProps) {
  return (
    <>
      <p className="text-secondary mb-4 font-serif text-base font-semibold">
        이 책을 내 서재에 등록할게요.
      </p>
      <div className="flex flex-1 flex-col">
        <PrefillContent bookId={bookId} />
      </div>
    </>
  );
}

function PrefillContent({ bookId }: PrefillBookProps) {
  const router = useRouter();
  const state = useBookDetail(bookId);
  const myLibraryEntryId = state.status === 'success' ? state.book.myLibraryEntryId : null;

  // 이미 내 서재에 있는 책이면 등록 대신 그 노트로 이동한다
  useEffect(() => {
    if (myLibraryEntryId) router.replace(`/notes?item=${myLibraryEntryId}`);
  }, [myLibraryEntryId, router]);

  if (state.status === 'loading' || myLibraryEntryId) {
    return <PrefillFormSkeleton />;
  }

  if (state.status === 'notFound' || state.status === 'error') {
    const isNotFound = state.status === 'notFound';
    return (
      <StatusNotice
        className="flex-1"
        icon={
          isNotFound ? (
            <FileXCorner className="text-primary size-14" strokeWidth={1.4} aria-hidden="true" />
          ) : (
            <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
          )
        }
        title={isNotFound ? '책을 찾을 수 없어요' : '책을 불러오지 못했어요'}
        description={isNotFound ? '직접 검색해서 등록해주세요.' : '잠시 후 다시 시도해주세요.'}
        action={
          <Button className="mt-2 px-4" size="sm" onClick={() => router.replace('/notes/add')}>
            검색해서 등록하기
          </Button>
        }
      />
    );
  }

  return <PrefillForm book={state.book} />;
}

function PrefillForm({ book }: { book: BookDetail }) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const { openDialog, closeDialog } = useDialog();
  const { showActionFailed } = useCommonDialog();
  const [color, setColor] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!token || color === null || isSubmitting) return;

    setIsSubmitting(true);
    const result = await LibraryService.createEntryByBookId(book.id, color, token);
    if (result.isSuccess) {
      router.push(`/notes?item=${result.data.id}`);
      return;
    }
    setIsSubmitting(false);

    // 화면을 연 사이에 다른 곳에서 먼저 등록된 경우
    if (result.statusCode === 409) {
      openDialog(
        <Modal
          title="이미 서재에 등록된 책이에요."
          buttons={[
            <Button
              key="close"
              onClick={() => {
                closeDialog();
                router.replace('/notes');
              }}
            >
              확인
            </Button>,
          ]}
          showCloseButton={false}
        />,
      );
      return;
    }
    showActionFailed('등록');
  };

  return (
    <div className="flex flex-1 flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        <div className="border-primary/15 bg-primary/5 flex items-center gap-4 rounded-xl border p-4">
          <BookCover coverUrl={book.coverUrl} title={book.title} size="lg" className="shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="line-clamp-2 font-serif text-lg font-extrabold break-keep">
              {book.title}
            </p>
            <BookMeta
              author={book.author}
              publisher={book.publisher}
              publishedAt={book.publishedAt}
              className="line-clamp-none text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="color" className="mb-2 block font-serif text-lg font-bold">
            색상
          </label>
          <BookColorPicker id="color" value={color} onChange={setColor} disabled={isSubmitting} />
        </div>
      </div>
      <Button
        type="button"
        disabled={color === null || isSubmitting}
        isLoading={isSubmitting}
        onClick={handleSubmit}
      >
        등록하기
      </Button>
    </div>
  );
}

function PrefillFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="책을 불러오는 중"
      className="animate-shimmer flex flex-1 flex-col justify-between gap-6 [--shimmer-color:var(--background)]"
    >
      <div className="flex flex-col gap-6">
        <div className="border-primary/15 flex items-center gap-4 rounded-xl border p-4">
          <Skeleton className="h-30 w-20 shrink-0 rounded-sm" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
        <div>
          <Skeleton className="mb-2 h-7 w-10" />
          <Skeleton className="h-12.5 rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-13.5 rounded-xl" />
    </div>
  );
}
