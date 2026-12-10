'use client';

import { useCallback, useEffect, useState } from 'react';

import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useAuthStore } from '@/store/authStore';
import BadgesService from '@/services/badges';

export function useBadges(userId: string) {
  const token = useAuthStore((state) => state.token);
  const { showActionFailed } = useCommonDialog();

  const [earnedBadgeCodes, setEarnedBadgeCodes] = useState<string[]>([]);
  const [selectedBadgeCode, setSelectedBadgeCode] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    BadgesService.getUserBadges(userId).then((result) => {
      if (ignore || !result.isSuccess) return;
      setEarnedBadgeCodes(result.data.earned.map((badge) => badge.badgeCode));
      setSelectedBadgeCode(result.data.selectedBadgeCode);
    });
    return () => {
      ignore = true;
    };
  }, [userId]);

  const selectBadge = useCallback(
    async (badgeCode: string | null): Promise<boolean> => {
      if (!token) return false;
      const result = await BadgesService.selectBadge(badgeCode, token);
      if (result.isSuccess) {
        setSelectedBadgeCode(badgeCode);
        return true;
      }
      if (result.statusCode !== 401) showActionFailed('대표 뱃지 변경');
      return false;
    },
    [token, showActionFailed],
  );

  return { earnedBadgeCodes, selectedBadgeCode, selectBadge };
}
