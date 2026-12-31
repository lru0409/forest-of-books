'use client';

import { useRouter } from 'next/navigation';
import { BookImage, Library, Plus } from 'lucide-react';

import {
  GENRES,
  GENRE_LABELS,
  READING_STATUS_LABELS,
  READING_STATUS_ICONS,
  READING_STATUSES,
  type Genre,
  type ReadingStatus,
} from '@/lib';
import {
  MultiSelectFilter,
  SearchInput,
  SegmentedToggle,
  type SegmentedToggleOption,
} from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import type { ViewMode } from '../../types';

const VIEW_OPTIONS: SegmentedToggleOption<ViewMode>[] = [
  { value: 'shelf', label: '책등', icon: Library },
  { value: 'card', label: '표지', icon: BookImage },
];

interface FilterBarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedGenres: Genre[];
  onSelectedGenresChange: (genres: Genre[]) => void;
  selectedStatuses: ReadingStatus[];
  onSelectedStatusesChange: (statuses: ReadingStatus[]) => void;
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

export function FilterBar({
  searchQuery,
  onSearchQueryChange,
  selectedGenres,
  onSelectedGenresChange,
  selectedStatuses,
  onSelectedStatusesChange,
  view,
  onViewChange,
}: FilterBarProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center gap-2 md:gap-3">
      <SearchInput
        value={searchQuery}
        onChange={onSearchQueryChange}
        placeholder="제목 또는 저자로 검색하세요."
        className="min-w-full md:min-w-70"
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <MultiSelectFilter
          label="장르"
          options={GENRES.map((genre) => ({ value: genre, label: GENRE_LABELS[genre] }))}
          selected={selectedGenres}
          onChange={(genres) => onSelectedGenresChange(genres as Genre[])}
        />
        <MultiSelectFilter
          label="읽기 상태"
          options={READING_STATUSES.map((status) => ({
            value: status,
            label: READING_STATUS_LABELS[status],
            icon: READING_STATUS_ICONS[status],
          }))}
          selected={selectedStatuses}
          onChange={(statuses) => onSelectedStatusesChange(statuses as ReadingStatus[])}
        />
        <SegmentedToggle
          value={view}
          onChange={onViewChange}
          options={VIEW_OPTIONS}
          ariaLabel="책 목록 보기 방식"
          size="sm"
        />
        <button
          type="button"
          onClick={() => router.push('/notes/add')}
          aria-label="책 추가하기"
          className="border-primary/30 bg-primary/8 text-primary hover:bg-primary hover:text-primary-foreground flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full border transition-colors"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function FilterBarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-shimmer flex flex-wrap items-center gap-2 [--shimmer-color:var(--background)] md:gap-3"
    >
      <Skeleton className="h-9.5 min-w-full rounded-full md:min-w-70" />
      <div className="flex flex-wrap items-center gap-1.5">
        <Skeleton className="h-7.5 w-15.5 rounded-full" />
        <Skeleton className="h-7.5 w-22 rounded-full" />
        <Skeleton className="h-8.5 w-18 rounded-full md:w-31.5" />
        <Skeleton className="size-7.5 rounded-full" />
      </div>
    </div>
  );
}
