'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import { LoadingNotice, PageHeader } from '@/components/common';
import { Container, NarrowPageLayout } from '@/components/layout';
import { PrefillBook, RegisterTabs } from './_components';

export default function AddBookPage() {
  return (
    <Suspense
      fallback={
        <Container className="flex items-center justify-center">
          <LoadingNotice />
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
    <NarrowPageLayout backFallbackHref="/notes">
      <PageHeader title="책 등록하기" />
      {bookId ? <PrefillBook bookId={bookId} /> : <RegisterTabs />}
    </NarrowPageLayout>
  );
}
