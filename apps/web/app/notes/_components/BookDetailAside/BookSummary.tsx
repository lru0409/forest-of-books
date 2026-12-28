import { useState } from 'react';

import {
  cn,
  READING_STATUSES,
  READING_STATUS_LABELS,
  READING_STATUS_ICONS,
  READING_STATUS_STYLES,
  type LibraryEntryListItem,
  type ReadingStatus,
  type RequestStatus,
} from '@/lib';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { BookCover, BookColorPalette, BookMeta, GenreBadge } from '@/components/common';

interface BookSummaryProps {
  item: LibraryEntryListItem;
  publisher?: string | null;
  publishedAt?: string | null;
  onStatusChange: (status: ReadingStatus) => void;
  detailStatus: RequestStatus;
  onColorChange: (color: string) => void;
}

export function BookSummary({
  item,
  publisher,
  publishedAt,
  onStatusChange,
  detailStatus,
  onColorChange,
}: BookSummaryProps) {
  const isDetailLoading = detailStatus === 'idle' || detailStatus === 'loading';

  return (
    <div className="flex gap-5">
      <BookCover coverUrl={item.coverUrl} title={item.title} color={item.color} size="lg" />
      <div className="flex-1 pt-1">
        <h2 className="text-primary line-clamp-2 font-serif text-xl font-extrabold">
          {item.title}
        </h2>
        <BookMeta
          author={item.author}
          publisher={publisher}
          publishedAt={publishedAt}
          isLoadingPublicationInfo={isDetailLoading}
          className="mt-1 text-sm"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <GenreBadge genre={item.genre} />
          {isDetailLoading ? (
            <ReadingStatusSelectSkeleton />
          ) : (
            <ReadingStatusSelect status={item.status} onChange={onStatusChange} />
          )}
          <BookColorSwatch color={item.color} onChange={onColorChange} />
        </div>
      </div>
    </div>
  );
}

function ReadingStatusSelect({
  status,
  onChange,
}: {
  status: ReadingStatus;
  onChange: (status: ReadingStatus) => void;
}) {
  return (
    <Select value={status} onValueChange={(value) => onChange(value as ReadingStatus)}>
      <SelectTrigger
        aria-label="읽기 상태 변경"
        emphasizeOpenState={false}
        className={cn(
          'h-7.5 w-fit gap-1 rounded-full px-2 py-0 text-xs font-semibold',
          READING_STATUS_STYLES[status],
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-2xl p-1.5">
        <div className="flex flex-col gap-1.5">
          {READING_STATUSES.map((value) => {
            const Icon = READING_STATUS_ICONS[value];
            return (
              <SelectItem
                key={value}
                value={value}
                interactive={false}
                className={cn('rounded-full text-xs font-semibold', READING_STATUS_STYLES[value])}
              >
                <span className="flex items-center gap-1 transition-transform duration-150 group-data-highlighted:scale-107">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {READING_STATUS_LABELS[value]}
                </span>
              </SelectItem>
            );
          })}
        </div>
      </SelectContent>
    </Select>
  );
}

function BookColorSwatch({
  color,
  onChange,
}: {
  color: string;
  onChange: (color: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="책 색상 변경"
          className="group border-primary/20 flex size-7 cursor-pointer items-center justify-center rounded-full border"
        >
          <span
            className="size-4.5 rounded-full transition-transform group-hover:scale-110"
            style={{ backgroundColor: color }}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-2xl p-3">
        <BookColorPalette
          value={color}
          onChange={(c) => {
            onChange(c);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function ReadingStatusSelectSkeleton() {
  return <Skeleton className="animate-shimmer h-7.5 w-22 rounded-full" />;
}
