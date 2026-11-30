import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

type StatusNoticeSize = 'default' | 'sm';

const CLASS_NAMES_BY_SIZE: Record<StatusNoticeSize, { title: string; description: string }> = {
  default: {
    title: 'mt-5 mb-1.5 text-lg font-semibold',
    description: 'text-base font-semibold',
  },
  sm: {
    title: 'mt-3 mb-1 text-[15px] font-bold',
    description: 'text-xs',
  },
};

interface StatusNoticeProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: StatusNoticeSize;
  className?: string;
}

export function StatusNotice({
  icon,
  title,
  description,
  action,
  size = 'default',
  className,
}: StatusNoticeProps) {
  const classNames = CLASS_NAMES_BY_SIZE[size];

  return (
    <div
      className={cn(
        'mx-auto flex max-w-100 flex-col items-center justify-center text-center',
        className,
      )}
    >
      {icon}
      <p className={cn('text-primary', classNames.title)}>{title}</p>
      {description && (
        <p className={cn('text-secondary', classNames.description, action && 'mb-3')}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
