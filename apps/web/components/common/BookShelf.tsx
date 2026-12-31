import { type ReactNode } from 'react';
import Link from 'next/link';

import { cn, type LibraryEntryListItem } from '@/lib';
import { Skeleton } from '@/components/ui/skeleton';
import { BookCover } from './BookCover';

export function BookShelf({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-y-4 overflow-x-clip md:grid-cols-[repeat(auto-fill,minmax(156px,1fr))]">
      {children}
    </div>
  );
}

interface BookShelfItemProps {
  item: LibraryEntryListItem;
  href: string;
  replace?: boolean;
  scroll?: boolean;
  emergeDelayMs?: number; // 넘기면 선반은 그대로 두고 책과 글자만 떠오르며 나타난다
}

// 선반 위에 표지를 세우고 아래에 책 정보를 적는다
export function BookShelfItem({ item, href, replace, scroll, emergeDelayMs }: BookShelfItemProps) {
  const { title, author, color, coverUrl } = item;

  const emerge = (() => {
    if (emergeDelayMs === undefined) {
      return { className: '', delayMs: undefined };
    }
    return { className: 'animate-emerge', style: { animationDelay: `${emergeDelayMs}ms` } };
  })();

  return (
    <Link
      href={href}
      replace={replace}
      scroll={scroll}
      title={`${title} — ${author}`}
      className="group/book focus-visible:outline-ring/50 min-w-0 focus-visible:outline-3 focus-visible:-outline-offset-3"
    >
      <div
        className={cn(
          'relative z-1 -mb-2 flex h-44 items-end justify-center px-2',
          emerge.className,
        )}
        style={emerge.style}
      >
        <BookCover
          coverUrl={coverUrl}
          title={title}
          color={color}
          className="h-42 w-28 items-end transition-transform duration-200 ease-out group-hover/book:-translate-y-1.5 [&>img]:shadow-md [&[role=img]]:items-center"
        />
      </div>
      <ShelfBoard />
      <div
        className={cn('flex min-h-17.5 flex-col gap-0.5 px-2 pt-3 text-center', emerge.className)}
        style={emerge.style}
      >
        <h3 className="text-primary line-clamp-2 font-serif text-[15px] leading-5 font-bold wrap-anywhere break-keep">
          {title}
        </h3>
        <p className="text-secondary truncate text-xs">{author}</p>
      </div>
    </Link>
  );
}

function ShelfBoard() {
  return (
    <div aria-hidden="true" className="pointer-events-none group-last/book:w-screen">
      <div className="h-4 bg-yellow-800/50" />
      <div className="h-2 bg-yellow-900/55" />
    </div>
  );
}

// 반짝임 띠가 선반을 가리지 않도록 표지와 글자에만 준다
export function BookShelfItemSkeleton() {
  return (
    <div className="group/book min-w-0">
      <div className="relative z-1 -mb-2 flex h-44 items-end justify-center px-2">
        <Skeleton className="animate-shimmer bg-primary-foreground h-41 w-28 rounded-sm" />
      </div>
      <ShelfBoard />
      <div className="animate-shimmer flex min-h-17.5 flex-col items-center gap-0.5 px-2 pt-3 [--shimmer-color:var(--background)]">
        <Skeleton className="my-0.5 h-4 w-24" />
        <Skeleton className="my-0.5 h-3 w-14" />
      </div>
    </div>
  );
}
