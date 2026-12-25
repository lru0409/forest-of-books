'use client';

import { useEffect, useState } from 'react';
import { TriangleAlert } from 'lucide-react';

import { Spinner, StatusNotice } from '@/components/common';
import { Modal } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { BADGE_LIST, cn, type Badge, type RequestStatus } from '@/lib';
import BadgesService from '@/services/badges';

interface BadgeCollectionModalProps {
  userId: string;
  selectedBadgeCode: string | null;
  isOwner: boolean;
  onSelect?: (badge: Badge) => Promise<void>;
}

export function BadgeCollectionModal({ userId, ...gridProps }: BadgeCollectionModalProps) {
  const [status, setStatus] = useState<RequestStatus>('loading');
  const [earnedBadgeCodes, setEarnedBadgeCodes] = useState<string[]>([]);
  const [retryCount, setRetryCount] = useState(0); // 바뀌면 다시 불러온다

  useEffect(() => {
    let ignore = false;
    BadgesService.getUserBadges(userId).then((result) => {
      if (ignore) return;
      if (result.isSuccess) {
        setEarnedBadgeCodes(result.data.earned.map((badge) => badge.badgeCode));
        setStatus('success');
      } else {
        setStatus('error');
      }
    });
    return () => {
      ignore = true;
    };
  }, [userId, retryCount]);

  return (
    <Modal
      title="획득한 뱃지"
      content={
        <div className="relative">
          {status === 'loading' ? (
            <BadgeGridSkeleton />
          ) : (
            <BadgeGrid earnedBadgeCodes={earnedBadgeCodes} {...gridProps} />
          )}
          {status === 'error' && (
            <div className="absolute inset-0 flex items-center justify-center bg-white">
              <StatusNotice
                size="sm"
                className="min-h-60 py-6"
                icon={
                  <TriangleAlert
                    className="text-primary size-10"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                }
                title="뱃지를 불러오지 못했어요"
                description="잠시 후 다시 시도해주세요."
                action={
                  <Button
                    size="sm"
                    className="px-3.5 py-1.5"
                    onClick={() => {
                      setStatus('loading');
                      setRetryCount((count) => count + 1);
                    }}
                  >
                    다시 시도
                  </Button>
                }
              />
            </div>
          )}
        </div>
      }
    />
  );
}

type BadgeGridProps = Omit<BadgeCollectionModalProps, 'userId'> & {
  earnedBadgeCodes: string[];
};

function BadgeGrid({ earnedBadgeCodes, selectedBadgeCode, isOwner, onSelect }: BadgeGridProps) {
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  const handleSelect = async (badge: Badge) => {
    if (!onSelect || pendingCode) return;
    setPendingCode(badge.code);
    try {
      await onSelect(badge);
    } finally {
      setPendingCode(null);
    }
  };

  return (
    <TooltipProvider>
      <div className="grid grid-cols-4 gap-3 p-3">
        {BADGE_LIST.map((badge) => {
          const isEarned = earnedBadgeCodes.includes(badge.code);
          const isSelected = badge.code === selectedBadgeCode;
          const isPending = badge.code === pendingCode;

          return (
            <Tooltip key={badge.code} disableHoverableContent>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'group relative flex flex-col items-center justify-center gap-0 rounded-lg py-1 text-center transition-opacity',
                    isOwner && isEarned && !pendingCode && 'cursor-pointer',
                    isOwner && (!isEarned || pendingCode) && 'cursor-not-allowed',
                    pendingCode && 'opacity-50',
                  )}
                  aria-busy={isPending}
                  onClick={() => {
                    if (isOwner && isEarned) void handleSelect(badge);
                  }}
                >
                  <span
                    className={cn(
                      'mb-1.5 flex size-15 items-center justify-center rounded-full transition-shadow',
                      !isEarned && 'bg-muted',
                      isEarned &&
                        isSelected &&
                        'shadow-[0_0_16px_6px_color-mix(in_srgb,var(--glow)_50%,transparent)]',
                      isEarned &&
                        'group-hover:shadow-[0_0_16px_6px_color-mix(in_srgb,var(--glow)_50%,transparent)]',
                    )}
                    style={
                      isEarned
                        ? ({
                            backgroundImage: badge.bgGradient,
                            '--glow': badge.glowColor,
                          } as React.CSSProperties)
                        : undefined
                    }
                  >
                    {isPending ? (
                      <Spinner className="size-8 text-white" strokeWidth={3} />
                    ) : (
                      <badge.icon
                        className={cn('size-8', isEarned ? 'text-white' : 'text-muted-foreground')}
                      />
                    )}
                  </span>
                  <span
                    className={cn(
                      'line-clamp-1 text-xs font-semibold',
                      isEarned ? 'text-black' : 'text-muted-foreground',
                    )}
                  >
                    {badge.title}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-muted" arrowClassName="fill-muted">
                {badge.description}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

function BadgeGridSkeleton() {
  return (
    <div
      role="status"
      aria-label="뱃지를 불러오는 중"
      className="animate-shimmer grid grid-cols-4 gap-3 p-3"
    >
      {BADGE_LIST.map((badge) => (
        <div key={badge.code} className="flex flex-col items-center py-1">
          <Skeleton className="mb-1.5 size-15 rounded-full" />
          <Skeleton className="my-0.5 h-3 w-12" />
        </div>
      ))}
    </div>
  );
}
