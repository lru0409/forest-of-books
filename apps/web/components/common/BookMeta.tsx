import { cn, formatDateOnly } from '@/lib';

interface BookMetaProps {
  author: string;
  publisher?: string | null;
  publishedAt?: string | null; // YYYY-MM-DD
  className?: string;
}

// 책의 저자, 출판사, 출간일을 한 줄로 표시한다 (박경리 / 나남출판 / 1994.01.01)
export function BookMeta({ author, publisher, publishedAt, className }: BookMetaProps) {
  return (
    <span className={cn('text-secondary line-clamp-1 block', className)}>
      {[author, publisher, publishedAt && formatDateOnly(publishedAt)].filter(Boolean).join(' / ')}
    </span>
  );
}
