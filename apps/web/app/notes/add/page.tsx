'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

import { Spinner } from '@/components/common';
import { Container } from '@/components/layout';
import { PrefillBook, RegisterTabs } from './_components';

export default function AddBookPage() {
  return (
    <Suspense
      fallback={
        <Container className="flex items-center justify-center">
          <Spinner className="text-primary size-10" />
        </Container>
      }
    >
      <AddBookContent />
    </Suspense>
  );
}

function AddBookContent() {
  const router = useRouter();
  const bookId = useSearchParams().get('bookId');

  return (
    <Container className="flex items-start justify-center">
      <div className="relative mt-16 flex min-h-[calc(100%-4rem)] w-125 flex-col">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-secondary hover:text-primary absolute -top-9.5 left-0 flex cursor-pointer items-center gap-0.5 text-sm font-medium transition-colors"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          돌아가기
        </button>
        <h1 className="mb-2 text-3xl font-bold">책 등록하기</h1>
        {bookId ? <PrefillBook bookId={bookId} /> : <RegisterTabs />}
      </div>
    </Container>
  );
}
