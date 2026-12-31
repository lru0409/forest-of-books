'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { BookShelf, BookShelfItem, BookShelfItemSkeleton } from '@/components/common';
import { type LibraryEntryListItem } from '@/lib';

interface LibraryShelfProps {
  items: LibraryEntryListItem[];
}

// 책을 누르면 같은 화면에서 상세 패널이 열리도록 주소에 item만 붙인다
export function LibraryShelf({ items }: LibraryShelfProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getItemHref = (itemId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('item', itemId);
    return `${pathname}?${params.toString()}`;
  };

  return (
    <BookShelf>
      {items.map((item, index) => (
        <BookShelfItem
          key={item.id}
          item={item}
          href={getItemHref(item.id)}
          replace={searchParams.has('item')}
          scroll={false}
          emergeDelayMs={Math.min(index, 20) * 40}
        />
      ))}
    </BookShelf>
  );
}

const SKELETON_COUNT = 20;

export function LibraryShelfSkeleton() {
  return (
    <div role="status" aria-label="서재를 불러오는 중">
      <BookShelf>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <BookShelfItemSkeleton key={index} />
        ))}
      </BookShelf>
    </div>
  );
}
