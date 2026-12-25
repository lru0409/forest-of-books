'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { SegmentedToggle, type SegmentedToggleOption } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import { type NewBookInput } from '@/lib';
import LibraryService from '@/services/library';
import { useAuthStore } from '@/store/authStore';
import { type Mode } from '../../types';
import { ManualTab } from './ManualTab';
import { SearchTab } from './SearchTab';

const MODE_OPTIONS: SegmentedToggleOption<Mode>[] = [
  { value: 'search', label: '검색' },
  { value: 'manual', label: '직접 입력' },
];

// 검색 / 직접 입력 탭을 오가며 책을 내 서재에 등록한다
export function RegisterTabs() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const [mode, setMode] = useState<Mode>('search');

  const handleAdd = async (
    book: NewBookInput,
    color: string,
  ): Promise<'success' | 'conflict' | 'error'> => {
    if (!token) return 'error';

    const result = await LibraryService.createEntry(book, color, token);
    if (result.isSuccess) {
      router.push('/notes');
      return 'success';
    }
    if (result.statusCode === 409) return 'conflict';
    return 'error';
  };

  return (
    <>
      <p className="text-secondary mb-3 font-serif text-base font-semibold">
        검색해서 등록하거나 직접 입력해주세요.
      </p>
      <div className="mb-4">
        <SegmentedToggle
          value={mode}
          onChange={setMode}
          options={MODE_OPTIONS}
          ariaLabel="책 등록 방식"
          fullWidth
        />
      </div>
      <div className="flex flex-1 flex-col">
        {mode === 'search' ? (
          <SearchTab onAdd={handleAdd} onGoToManual={() => setMode('manual')} />
        ) : (
          <ManualTab onAdd={handleAdd} />
        )}
      </div>
    </>
  );
}

export function RegisterTabsSkeleton() {
  return (
    <div
      role="status"
      aria-label="책 등록 화면을 불러오는 중"
      className="animate-shimmer [--shimmer-color:var(--background)]"
    >
      <Skeleton className="mt-0.5 mb-3.5 h-5 w-3/5" />
      <Skeleton className="mb-4 h-9.5 rounded-full" />
      <Skeleton className="h-9.5 rounded-full" />
    </div>
  );
}
