'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import { BackButton, Spinner } from '@/components/common';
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
  const bookId = useSearchParams().get('bookId');

  return (
    <Container className="flex items-start justify-center">
      <div className="relative mt-16 flex min-h-[calc(100%-4rem)] w-125 flex-col">
        <BackButton fallbackHref="/notes" className="absolute -top-9.5 left-0" />
        <h1 className="mb-2 text-3xl font-bold">책 등록하기</h1>
        {bookId ? <PrefillBook bookId={bookId} /> : <RegisterTabs />}
      </div>
    </Container>
  );
}
