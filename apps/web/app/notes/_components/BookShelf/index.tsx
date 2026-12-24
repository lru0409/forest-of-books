'use client';

import { useEffect, useRef, useState } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { TooltipProvider } from '@/components/ui/tooltip';
import { type LibraryEntryListItem } from '@/lib';
import { Item } from './Item';

interface BookShelfProps {
  items: LibraryEntryListItem[];
}

const BOOK_WIDTH = 48;
const BOOK_GAP = 6;
const ROW_PADDING_X = 0; // 한 줄의 실제 padding (양쪽 합, 각 0px)
const MIN_SIDE_MARGIN_X = 20; // 선반 양쪽에 최소로 남기고 싶은 여백 (양쪽 합, 각 10px)
const DEFAULT_BOOKS_PER_SHELF = 10;

export function BookShelf({ items }: BookShelfProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [booksPerShelf, setBooksPerShelf] = useState(DEFAULT_BOOKS_PER_SHELF);
  const [firstBookOffset, setFirstBookOffset] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateLayout = () => {
      const contentWidth = container.clientWidth - ROW_PADDING_X - MIN_SIDE_MARGIN_X;
      const count = Math.max(1, Math.floor((contentWidth + BOOK_GAP) / (BOOK_WIDTH + BOOK_GAP)));
      const booksWidth = count * BOOK_WIDTH + (count - 1) * BOOK_GAP;
      const extraSlack = Math.max(0, contentWidth - booksWidth);

      setBooksPerShelf(count);
      setFirstBookOffset(MIN_SIDE_MARGIN_X / 2 + extraSlack / 2);
    };

    updateLayout();

    const observer = new ResizeObserver(updateLayout);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const shelves: LibraryEntryListItem[][] = [];
  for (let i = 0; i < items.length; i += booksPerShelf) {
    shelves.push(items.slice(i, i + booksPerShelf));
  }

  return (
    <TooltipProvider>
      <div ref={containerRef} className="flex flex-col gap-6">
        {shelves.map((shelfBooks, shelfIndex) => (
          <div
            key={shelfIndex}
            className="animate-emerge flex flex-col"
            style={{ animationDelay: `${shelfIndex * 100}ms` }}
          >
            {/* 책들 */}
            <div className="z-1 -mb-2 flex gap-1.5" style={{ marginLeft: firstBookOffset }}>
              {shelfBooks.map((item) => (
                <Item key={item.id} item={item} />
              ))}
            </div>

            {/* 선반 */}
            <div className="h-4 rounded-t-sm bg-yellow-800/50 shadow-md" />
            <div className="h-2 rounded-b-sm bg-yellow-900/55" />
          </div>
        ))}
      </div>
    </TooltipProvider>
  );
}

const SKELETON_SHELF_COUNT = 2;
const SKELETON_BOOK_COUNT = 40; // 넓은 화면의 한 줄도 채우는 개수. 넘치는 책은 다음 줄로 밀려 가려진다

export function BookShelfSkeleton() {
  return (
    <div role="status" aria-label="서재를 불러오는 중" className="flex flex-col gap-6">
      {Array.from({ length: SKELETON_SHELF_COUNT }, (_, shelfIndex) => (
        <div key={shelfIndex} className="animate-shimmer [--shimmer-color:var(--background)]">
          <div className="flex h-50 flex-wrap justify-center gap-1.5 overflow-hidden px-2.5">
            {Array.from({ length: SKELETON_BOOK_COUNT }, (_, bookIndex) => (
              <Skeleton key={bookIndex} className="h-50 w-12 rounded-t-sm rounded-b-none" />
            ))}
          </div>
          <Skeleton className="bg-primary/20 h-4 rounded-sm" />
        </div>
      ))}
    </div>
  );
}
