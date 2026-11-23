'use client';

import { useCallback, useRef, useState } from 'react';

import type { ApiResponse } from '../types/api';

interface OptimisticToggleError {
  statusCode: number;
  next: boolean;
}

interface UseOptimisticToggleOptions {
  initialValue: boolean;
  onError?: (error: OptimisticToggleError) => void;
}

// 요청 결과를 기다리지 않고 값을 먼저 바꾸고, 실패하면 되돌린다. 요청 중에는 다시 누를 수 없다.
export function useOptimisticToggle({ initialValue, onError }: UseOptimisticToggleOptions) {
  const [value, setValue] = useState(initialValue);
  const [isPending, setIsPending] = useState(false);
  const isPendingRef = useRef(false);

  const toggle = useCallback(
    async (request: (next: boolean) => Promise<ApiResponse>) => {
      if (isPendingRef.current) return;

      isPendingRef.current = true;
      setIsPending(true);
      const next = !value;
      setValue(next);

      try {
        const result = await request(next);
        if (!result.isSuccess) {
          setValue(!next);
          // 401은 apiRequest가 이미 안내하므로 따로 알리지 않는다
          if (result.statusCode !== 401) onError?.({ statusCode: result.statusCode, next });
        }
      } finally {
        isPendingRef.current = false;
        setIsPending(false);
      }
    },
    [value, onError],
  );

  return { value, isPending, toggle };
}
