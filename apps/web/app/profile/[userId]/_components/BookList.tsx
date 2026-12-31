import { BookOpen } from 'lucide-react';

import { type LibraryEntryListItem } from '@/lib';
import { BookShelfItem, BookShelfItemSkeleton, BookShelf, StatusNotice } from '@/components/common';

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

  // 내 프로필은 서재 패널로, 남의 프로필은 포스트 상세로 이동
  return (
    <BookShelf>
      {items.map((item) => (
        <BookShelfItem
          key={item.id}
          item={item}
          href={isOwner ? `/notes?item=${item.id}` : `/posts/${item.id}`}
        />
      ))}
    </BookShelf>
  );
}

const SKELETON_COUNT = 8;

export function BookListSkeleton() {
  return (
    <div aria-hidden="true">
      <BookShelf>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <BookShelfItemSkeleton key={index} />
        ))}
      </BookShelf>
    </div>
  );
}
