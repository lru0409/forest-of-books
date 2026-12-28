import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { ko } from 'react-day-picker/locale';

import { cn, dateToYmd, formatYmd, ymdToDate } from '@/lib';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';

export interface ReadingDatesPatch {
  startedAt?: string | null;
  finishedAt?: string | null;
}

interface ReadingDatesProps {
  startedAt: string | null; // YYYY-MM-DD
  finishedAt: string | null; // YYYY-MM-DD
  disabled: boolean; // 상세 정보를 불러오지 못함
  onChange: (patch: ReadingDatesPatch) => Promise<boolean>;
}

// 읽기 시작일·완독일 표시와 직접 수정
export function ReadingDates({ startedAt, finishedAt, disabled, onChange }: ReadingDatesProps) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
      <DateField
        id="reading-started-at"
        label="읽기 시작일"
        value={startedAt}
        max={finishedAt}
        disabled={disabled}
        onSave={(value) => onChange({ startedAt: value })}
      />
      <DateField
        id="reading-finished-at"
        label="완독일"
        value={finishedAt}
        min={startedAt}
        disabled={disabled}
        onSave={(value) => onChange({ finishedAt: value })}
      />
    </div>
  );
}

function DateField({
  id,
  label,
  value,
  min = null,
  max = null,
  disabled,
  onSave,
}: {
  id: string;
  label: string;
  value: string | null;
  min?: string | null; // 이 날짜보다 빠른 날은 고를 수 없다
  max?: string | null; // 이 날짜보다 늦은 날은 고를 수 없다
  disabled: boolean;
  onSave: (value: string | null) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const labelId = `${id}-label`;
  const initialMonth = value ?? max;

  const handleSelect = (next: string | null) => {
    setOpen(false);
    if (next !== value) onSave(next);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span id={labelId} className="text-secondary text-sm">
        {label}
      </span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            aria-labelledby={`${labelId} ${id}`}
            disabled={disabled}
            className={cn(
              'text-primary border-primary/20 focus-visible:border-primary aria-expanded:border-primary flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 tabular-nums outline-none',
              'disabled:bg-primary/5 disabled:text-primary/40 disabled:cursor-not-allowed',
            )}
          >
            <span className={cn('truncate', !value && 'text-secondary')}>
              {value ? formatYmd(value) : '날짜 선택'}
            </span>
            <CalendarIcon className="size-3.5 shrink-0" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          collisionPadding={12}
          className="w-auto gap-1 rounded-2xl p-2"
        >
          <Calendar
            mode="single"
            required
            locale={ko}
            captionLayout="dropdown"
            selected={value ? ymdToDate(value) : undefined}
            defaultMonth={initialMonth ? ymdToDate(initialMonth) : undefined}
            disabled={[
              ...(min ? [{ before: ymdToDate(min) }] : []),
              ...(max ? [{ after: ymdToDate(max) }] : []),
            ]}
            onSelect={(date) => handleSelect(dateToYmd(date))}
          />
          {value && (
            <button
              type="button"
              onClick={() => handleSelect(null)}
              className="text-secondary hover:bg-primary/5 focus-visible:ring-ring/50 cursor-pointer rounded-md py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-3"
            >
              날짜 지우기
            </button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function ReadingDatesSkeleton() {
  return (
    <div aria-hidden="true" className="animate-shimmer mt-5 grid grid-cols-2 gap-3">
      {['startedAt', 'finishedAt'].map((field) => (
        <div key={field} className="flex flex-col gap-1">
          <Skeleton className="my-0.75 h-3.5 w-16" />
          <Skeleton className="h-8.5" />
        </div>
      ))}
    </div>
  );
}
