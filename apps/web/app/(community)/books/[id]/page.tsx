'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FileXCorner, TriangleAlert } from 'lucide-react';

import { StatusNotice } from '@/components/common';
import { Button } from '@/components/ui';
import { type BookDetail, formatCount } from '@/lib';
import { useBookDetail } from '@/lib/hooks/useBookDetail';
import {
  BookHeader,
  BookHeaderSkeleton,
  BookNotesList,
  BookNotesListSkeleton,
  MyNoteSlot,
  MyNoteSlotSkeleton,
} from './_components';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const state = useBookDetail(id);

  if (state.status === 'loading') {
    return <BookDetailSkeleton />;
  }

  if (state.status === 'notFound') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<FileXCorner className="text-primary size-14" strokeWidth={1.4} aria-hidden="true" />}
        title="책을 찾을 수 없어요"
        description="삭제되었거나 잘못된 주소예요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">피드로 돌아가기</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === 'error') {
    return (
      <StatusNotice
        className="flex-1"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="책 정보를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">피드로 돌아가기</Link>
          </Button>
        }
      />
    );
  }

  return <BookDetailContent book={state.book} />;
}

function BookDetailContent({ book }: { book: BookDetail }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 pt-3 sm:pt-5">
      <BookHeader book={book} />
      <section aria-labelledby="book-notes-heading" className="flex flex-1 flex-col gap-4">
        <h2 id="book-notes-heading" className="text-primary font-serif text-lg font-bold">
          공개 노트{' '}
          <span className="tabular-nums">
            {formatCount(book.publicNoteCount, { compact: true })}
          </span>
        </h2>
        <MyNoteSlot book={book} />
        <BookNotesList bookId={book.id} pinnedEntryId={book.myPost?.entryId} />
      </section>
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 pt-3 sm:pt-5">
      <BookHeaderSkeleton />
      <div className="flex flex-1 flex-col gap-4">
        <p className="text-primary font-serif text-lg font-bold">공개 노트</p>
        <MyNoteSlotSkeleton />
        <BookNotesListSkeleton />
      </div>
    </div>
  );
}
