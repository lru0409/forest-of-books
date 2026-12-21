import { cn } from '@/lib';

interface RecentLoginBadgeProps {
  side: 'top' | 'bottom';
  className?: string;
}

// 최근 로그인 방식에 붙이는 말풍선
export function RecentLoginBadge({ side, className }: RecentLoginBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-primary text-primary-foreground pointer-events-none absolute z-10 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        "after:absolute after:left-1/2 after:-translate-x-1/2 after:border-x-4 after:border-x-transparent after:content-['']",
        side === 'top'
          ? 'after:border-t-primary after:top-full after:border-t-4'
          : 'after:border-b-primary after:bottom-full after:border-b-4',
        className,
      )}
    >
      최근 로그인
    </span>
  );
}
