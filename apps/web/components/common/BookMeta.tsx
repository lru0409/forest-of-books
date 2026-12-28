import { cn, formatYmd } from '@/lib';
import { Skeleton } from '@/components/ui/skeleton';

interface BookMetaProps {
  author: string;
  publisher?: string | null;
  publishedAt?: string | null; // YYYY-MM-DD
  isLoadingPublicationInfo?: boolean; // 저자는 먼저 보여주고 출판사·출간일 자리만 스켈레톤으로 채운다
  className?: string;
}

// 책의 저자, 출판사, 출간일을 한 줄로 표시한다 (박경리 / 나남출판 / 1994.01.01)
export function BookMeta({
  author,
  publisher,
  publishedAt,
  isLoadingPublicationInfo = false,
  className,
}: BookMetaProps) {
  if (isLoadingPublicationInfo) {
    return (
      <div className={cn('text-secondary flex items-center gap-2', className)}>
        <span className="line-clamp-1">{author}</span>
        <Skeleton className="animate-shimmer h-3.5 w-32 shrink-0" />
      </div>
    );
  }

  return (
    <span className={cn('text-secondary line-clamp-1 block', className)}>
      {[author, publisher, publishedAt && formatYmd(publishedAt)].filter(Boolean).join(' / ')}
    </span>
  );
}
