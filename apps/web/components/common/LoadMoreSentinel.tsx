import { type Ref } from 'react';

import { Spinner } from './Spinner';

interface LoadMoreSentinelProps {
  ref: Ref<HTMLDivElement>;
  hasMore: boolean;
  isLoading: boolean;
}

// 무한 스크롤 목록 맨 아래에 두는 감지 요소. 다음 페이지를 불러오는 동안 로딩을 보여준다.
export function LoadMoreSentinel({ ref, hasMore, isLoading }: LoadMoreSentinelProps) {
  if (!hasMore) return null;

  return (
    <div ref={ref} className="flex items-center justify-center gap-1.5 py-6">
      {isLoading && (
        <>
          <Spinner className="text-primary size-5" strokeWidth={4} />
          <p className="text-primary text-sm">불러오는 중...</p>
        </>
      )}
    </div>
  );
}
