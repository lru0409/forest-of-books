'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import { PageHeader } from '@/components/common';
import { NarrowPageLayout } from '@/components/layout';
import { PrefillBook, RegisterTabs, RegisterTabsSkeleton } from './_components';

export default function AddBookPage() {
  return (
    <Suspense fallback={<AddBookContentSkeleton />}>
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

function AddBookContentSkeleton() {
  return (
    <NarrowPageLayout backFallbackHref="/notes">
      <PageHeader title="책 등록하기" />
      <RegisterTabsSkeleton />
    </NarrowPageLayout>
  );
}
