import { Skeleton } from '@/components/ui/skeleton';
import { type LibraryEntryListItem } from '@/lib';
import { Item } from './Item';

interface BookCardGridProps {
  items: LibraryEntryListItem[];
}

export function BookCardGrid({ items }: BookCardGridProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5 md:gap-5">
      {items.map((item, index) => (
        <Item key={item.id} item={item} index={index} />
      ))}
    </div>
  );
}

const SKELETON_COUNT = 20;

export function BookCardGridSkeleton() {
  return (
    <div
      role="status"
      aria-label="서재를 불러오는 중"
      className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5 md:gap-5"
    >
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div
          key={index}
          className="animate-shimmer border-primary/15 flex rounded-lg border bg-white shadow-sm"
        >
          <Skeleton className="w-1.5 rounded-none" />
          <div className="flex flex-1 gap-3 p-4">
            <div className="flex flex-1 flex-col gap-2.5 pt-0.5">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3.5 w-1/2" />
              <div className="mt-auto flex items-center gap-1.5">
                <Skeleton className="h-7.5 w-13 rounded-full" />
                <Skeleton className="h-7 w-18 rounded-full" />
              </div>
            </div>
            <Skeleton className="-my-1 -mr-1 h-30 w-20 rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}
