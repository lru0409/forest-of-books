import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';
import { StatusNotice } from './StatusNotice';

interface LoadingNoticeProps {
  title?: string; // 없으면 스피너만 가운데에 둔다
  description?: string;
  className?: string;
}

export function LoadingNotice({ title, description, className }: LoadingNoticeProps) {
  const icon = <Spinner className="text-primary size-10" />;

  if (!title) {
    return (
      <div
        role="status"
        aria-label="불러오는 중"
        className={cn('flex flex-1 items-center justify-center', className)}
      >
        {icon}
      </div>
    );
  }

  return <StatusNotice icon={icon} title={title} description={description} className={className} />;
}
