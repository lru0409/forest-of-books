import Link from 'next/link';
import { BookOpen, Eye, EyeOff } from 'lucide-react';

import { type LibraryEntryListItem } from '@/lib';
import { StatusNotice, ReadingStatusBadge, BookCover, GenreBadge } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';

interface BookListProps {
  items: LibraryEntryListItem[];
  isOwner: boolean;
}

export function BookList({ items, isOwner }: BookListProps) {
  if (items.length === 0) {
    return (
      <StatusNotice
        className="min-h-60 flex-1"
        icon={<BookOpen className="text-primary size-14" strokeWidth={1.2} aria-hidden="true" />}
        title="등록한 책이 없어요"
      />
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => (
        <Item key={item.id} item={item} isOwner={isOwner} />
      ))}
    </div>
  );
}

// 내 프로필은 서재 패널로, 남의 프로필은 포스트 상세로 이동
function Item({ item, isOwner }: { item: LibraryEntryListItem; isOwner: boolean }) {
  const { id, title, author, genre, status, color, coverUrl, isPublic } = item;
  const href = isOwner ? `/notes?item=${id}` : `/posts/${id}`;

  return (
    <Link
      href={href}
      className="bg-card focus-visible:ring-ring/50 flex items-center gap-5 rounded-xl p-3 pr-4.5 shadow-sm transition-shadow outline-none hover:shadow-md focus-visible:ring-3"
      title={`${title} — ${author}`}
    >
      <BookCover coverUrl={coverUrl} title={title} color={color} />

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <h3 className="text-primary text-md line-clamp-2 font-serif font-bold">{title}</h3>
        </div>
        <p className="text-secondary truncate text-sm">{author}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isOwner && (
          <div className="border-primary/15 bg-muted text-foreground flex h-7.5 w-7.5 items-center justify-center rounded-full border">
            {isPublic ? (
              <Eye className="size-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="size-3.5" aria-hidden="true" />
            )}
            <span className="sr-only">{isPublic ? '공개' : '비공개'}</span>
          </div>
        )}
        <div className="hidden sm:block">
          <ReadingStatusBadge status={status} />
        </div>
        <div className="hidden sm:block">
          <GenreBadge genre={genre} />
        </div>
      </div>
    </Link>
  );
}

const SKELETON_COUNT = 6;

export function BookListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2.5">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div
          key={index}
          className="animate-shimmer bg-card flex items-center gap-5 rounded-xl p-3 pr-4.5 shadow-sm"
        >
          <Skeleton className="h-21 w-14 shrink-0 rounded-sm" />
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3.5 w-1/3" />
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
            <Skeleton className="h-7 w-18 rounded-full" />
            <Skeleton className="h-7.5 w-13 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
