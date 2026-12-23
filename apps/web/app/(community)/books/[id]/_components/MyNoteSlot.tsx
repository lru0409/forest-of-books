'use client';

import Link from 'next/link';
import { PenLine, Pin } from 'lucide-react';

import { Avatar, NoteCard } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import type { BookDetail } from '@/lib';
import { useMyNoteLink } from '@/lib/hooks/useMyNoteLink';
import { useAuthStore } from '@/store/authStore';

// 공개 노트 목록 첫 자리. 내 노트가 공개면 그 카드를 고정하고,
// 비공개로 서재에 있거나 아직 없으면 내 노트로 가는 자리를 둔다
export function MyNoteSlot({ book }: { book: BookDetail }) {
  const { myLibraryEntryId, myPost } = book;

  if (myPost) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-primary flex items-center gap-1.5 text-sm font-semibold">
          <Pin className="size-3.5" aria-hidden="true" />내 노트
        </p>
        <NoteCard item={myPost} className="border-primary/30" />
      </div>
    );
  }

  return <MyNotePrompt bookId={book.id} myLibraryEntryId={myLibraryEntryId} />;
}

// 내 노트로 가는 자리. 서재에 없으면 글쓰기를 권하고, 있으면(비공개) 내 노트로 안내한다
function MyNotePrompt({
  bookId,
  myLibraryEntryId,
}: {
  bookId: string;
  myLibraryEntryId: string | null;
}) {
  const me = useAuthStore((state) => state.user);
  const myNote = useMyNoteLink({ bookId, myLibraryEntryId });

  return (
    <Link
      href={myNote.href}
      onClick={myNote.onClick}
      className="group/prompt border-primary/25 hover:border-primary/50 hover:bg-primary-foreground/40 focus-visible:ring-ring/50 flex items-center gap-3 rounded-2xl border border-dashed px-5 py-4 transition-colors outline-none focus-visible:ring-3"
    >
      {me ? (
        <Avatar
          profileImageUrl={me.profileImage}
          nickname={me.nickname}
          className="border-primary/10 size-9 border shadow-none"
        />
      ) : (
        <span className="bg-primary-foreground text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
          <PenLine className="size-4" aria-hidden="true" />
        </span>
      )}
      <span className="text-primary/60 group-hover/prompt:text-primary/80 min-w-0 flex-1 font-serif text-[15px]">
        {myNote.hasNote ? '내 서재에 비공개로 담긴 책이에요' : '이 책을 읽고 어땠나요?'}
      </span>
      <span className="text-primary shrink-0 text-sm font-semibold">
        {myNote.hasNote ? '내 노트 보기' : '노트 쓰기'}
      </span>
    </Link>
  );
}

export function MyNoteSlotSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-shimmer border-primary/25 flex items-center gap-3 rounded-2xl border border-dashed px-5 py-4 [--shimmer-color:var(--background)]"
    >
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="ml-auto h-4 w-14" />
    </div>
  );
}
