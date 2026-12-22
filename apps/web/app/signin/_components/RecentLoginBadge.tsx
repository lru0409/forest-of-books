import { cn } from '@/lib';

// 최근 로그인 방식에 붙이는 배지
export function RecentLoginBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-background text-primary border-primary pointer-events-none absolute z-10 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        className,
      )}
    >
      최근 로그인
    </span>
  );
}
