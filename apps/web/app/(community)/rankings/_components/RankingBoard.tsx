import { type ReactNode } from 'react';
import { TriangleAlert, Trophy } from 'lucide-react';

import { Spinner, StatusNotice } from '@/components/common';
import { cn } from '@/lib';

const PODIUM_SIZE = 3;

// 단상 순서는 2위-1위-3위. DOM은 1·2·3위 순서 그대로 두고 화면 배치만 order로 바꾼다
const PODIUM_STEPS = [
  { order: 'order-2', step: 'h-28 bg-primary text-primary-foreground' },
  { order: 'order-1', step: 'h-20 bg-primary-foreground text-primary' },
  { order: 'order-3', step: 'h-16 bg-primary-foreground/60 text-primary' },
];

interface RankingBoardProps<T> {
  status: 'loading' | 'success' | 'error';
  items: T[];
  emptyDescription: string; // 순위가 비었을 때 이유 안내
  getKey: (item: T) => string;
  renderPodiumItem: (item: T, rank: number) => ReactNode; // 단상 위에 올라가는 내용
  renderRow: (item: T) => ReactNode; // 행에서 순위 숫자 오른쪽에 오는 내용
}

// 순위 목록. 폭이 넉넉하면 상위 3위를 단상으로, 좁으면 모두 행으로 보여준다
export function RankingBoard<T>({
  status,
  items,
  emptyDescription,
  getKey,
  renderPodiumItem,
  renderRow,
}: RankingBoardProps<T>) {
  if (status === 'loading') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<Spinner className="text-primary size-10" />}
        title="순위를 불러오는 중이에요"
      />
    );
  }

  if (status === 'error') {
    return (
      <StatusNotice
        className="flex-1"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="순위를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
      />
    );
  }

  if (items.length === 0) {
    return (
      <StatusNotice
        className="flex-1"
        icon={<Trophy className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />}
        title="아직 순위가 없어요"
        description={emptyDescription}
      />
    );
  }

  const hasPodium = items.length >= PODIUM_SIZE;

  return (
    <div className="@container">
      {hasPodium && (
        <ol className="mb-4 hidden grid-cols-3 items-end gap-1.5 @lg:grid">
          {PODIUM_STEPS.map(({ order, step }, index) => {
            const item = items[index];
            if (!item) return null;
            const rank = index + 1;
            return (
              <li key={getKey(item)} className={cn('flex flex-col', order)}>
                <div className="flex flex-col items-center gap-2 px-1 pb-3 text-center">
                  {renderPodiumItem(item, rank)}
                </div>
                <div className={cn('flex justify-center rounded-t-xl pt-3', step)}>
                  <RankNumber rank={rank} variant="podium" />
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <ol className="divide-primary/10 flex flex-col divide-y">
        {items.map((item, index) => {
          const rank = index + 1;
          return (
            <li key={getKey(item)} className={cn(hasPodium && rank <= PODIUM_SIZE && '@lg:hidden')}>
              <div className="has-[>a:hover]:bg-primary-foreground/50 -mx-3 flex items-center gap-4 rounded-xl px-3 py-3 transition-colors">
                <RankNumber rank={rank} variant="row" />
                {renderRow(item)}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function RankNumber({ rank, variant }: { rank: number; variant: 'podium' | 'row' }) {
  return (
    <span
      className={cn(
        'font-serif leading-none font-bold tabular-nums',
        variant === 'podium' && 'text-4xl',
        variant === 'row' && 'w-7 shrink-0 text-right text-2xl',
        variant === 'row' && (rank <= PODIUM_SIZE ? 'text-primary' : 'text-primary/45'),
      )}
    >
      {rank}
    </span>
  );
}
