import { Bookmark } from 'lucide-react';

import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  isBookmarked: boolean;
  isPending?: boolean;
  onToggle: () => void;
  className?: string;
}

export function BookmarkButton({
  isBookmarked,
  isPending = false,
  onToggle,
  className,
}: BookmarkButtonProps) {
  return (
    <button
      type="button"
      aria-label={isBookmarked ? '저장 취소' : '저장'}
      aria-pressed={isBookmarked}
      disabled={isPending}
      onClick={onToggle}
      className={cn(
        'group/bookmark text-primary/70 enabled:hover:text-primary focus-visible:ring-ring/50 -mx-1.5 flex cursor-pointer items-center rounded-md px-1.5 py-1 transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <Bookmark
        className={cn(
          'size-[18px] transition-transform group-enabled/bookmark:group-active/bookmark:scale-75 motion-reduce:transition-none',
          isBookmarked && 'fill-primary text-primary',
        )}
        aria-hidden="true"
      />
    </button>
  );
}
