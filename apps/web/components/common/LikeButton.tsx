import { Heart } from 'lucide-react';

import { cn, formatCount } from '@/lib/utils';

interface LikeButtonProps {
  isLiked: boolean;
  likeCount: number;
  isPending?: boolean;
  onToggle: () => void;
  className?: string;
}

export function LikeButton({
  isLiked,
  likeCount,
  isPending = false,
  onToggle,
  className,
}: LikeButtonProps) {
  return (
    <button
      type="button"
      aria-label={isLiked ? '좋아요 취소' : '좋아요'}
      aria-pressed={isLiked}
      disabled={isPending}
      onClick={onToggle}
      className={cn(
        'group/like text-primary/70 enabled:hover:text-primary focus-visible:ring-ring/50 -mx-1.5 flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <Heart
        className={cn(
          'size-[18px] transition-transform group-enabled/like:group-active/like:scale-75 motion-reduce:transition-none',
          isLiked && 'fill-red-500 text-red-500',
        )}
        aria-hidden="true"
      />
      <span title={`좋아요 ${formatCount(likeCount)}`}>
        {formatCount(likeCount, { compact: true })}
      </span>
    </button>
  );
}
