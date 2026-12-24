import { toast } from 'sonner';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib';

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
        key={`startedAt-${startedAt}`}
        id="reading-started-at"
        label="읽기 시작일"
        value={startedAt}
        max={finishedAt}
        outOfRangeMessage="읽기 시작일은 완독일보다 늦을 수 없어요."
        disabled={disabled}
        onSave={(value) => onChange({ startedAt: value })}
      />
      <DateField
        key={`finishedAt-${finishedAt}`}
        id="reading-finished-at"
        label="완독일"
        value={finishedAt}
        min={startedAt}
        outOfRangeMessage="완독일은 읽기 시작일보다 빠를 수 없어요."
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
  outOfRangeMessage,
  disabled,
  onSave,
}: {
  id: string;
  label: string;
  value: string | null;
  min?: string | null;
  max?: string | null;
  outOfRangeMessage: string;
  disabled: boolean;
  onSave: (value: string | null) => Promise<boolean>;
}) {
  const handleBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (!input.checkValidity()) {
      toast.error(input.validity.badInput ? '날짜를 끝까지 입력해주세요.' : outOfRangeMessage);
      input.value = value ?? '';
      return;
    }
    const next = input.value === '' ? null : input.value;
    if (next === value) return;

    const success = await onSave(next);
    if (!success) input.value = value ?? '';
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-secondary text-xs">
        {label}
      </label>
      <input
        id={id}
        type="date"
        defaultValue={value ?? ''}
        min={min ?? undefined}
        max={max ?? undefined}
        disabled={disabled}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        className={cn(
          'text-primary border-primary/20 focus:border-primary min-w-0 rounded-md border px-2 py-1 tabular-nums outline-none',
          'disabled:bg-primary/5 disabled:text-primary/40 disabled:cursor-not-allowed',
        )}
      />
    </div>
  );
}

export function ReadingDatesSkeleton() {
  return (
    <div aria-hidden="true" className="animate-shimmer mt-5 grid grid-cols-2 gap-3">
      {['startedAt', 'finishedAt'].map((field) => (
        <div key={field} className="flex flex-col gap-1">
          <Skeleton className="my-0.5 h-3 w-14" />
          <Skeleton className="h-7.5" />
        </div>
      ))}
    </div>
  );
}
