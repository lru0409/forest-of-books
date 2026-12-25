'use client';

import { useEffect, useState } from 'react';

// 인증 코드를 다시 보내기까지 남은 시간(초)을 센다
export function useResendCooldown(cooldownMs: number) {
  const [availableAt, setAvailableAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (availableAt === null) return;
    const intervalId = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= availableAt) clearInterval(intervalId);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [availableAt]);

  const remainingSeconds =
    availableAt === null ? 0 : Math.max(0, Math.ceil((availableAt - now) / 1000));

  const start = () => {
    const startedAt = Date.now();
    setNow(startedAt);
    setAvailableAt(startedAt + cooldownMs);
  };
  const reset = () => setAvailableAt(null);

  return { remainingSeconds, start, reset };
}
