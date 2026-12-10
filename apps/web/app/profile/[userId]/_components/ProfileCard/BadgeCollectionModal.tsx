'use client';

import { useState } from 'react';

import { Spinner } from '@/components/common';
import { Modal } from '@/components/layout';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { BADGE_LIST, cn, type Badge } from '@/lib';

interface BadgeCollectionModalProps {
  earnedBadgeCodes: string[];
  selectedBadgeCode: string | null;
  isOwner: boolean;
  onSelect?: (badge: Badge) => Promise<void>;
}

export function BadgeCollectionModal({
  earnedBadgeCodes,
  selectedBadgeCode,
  isOwner,
  onSelect,
}: BadgeCollectionModalProps) {
  return (
    <Modal
      title="획득한 뱃지"
      content={
        <BadgeGrid
          earnedBadgeCodes={earnedBadgeCodes}
          selectedBadgeCode={selectedBadgeCode}
          isOwner={isOwner}
          onSelect={onSelect}
        />
      }
    />
  );
}

function BadgeGrid({
  earnedBadgeCodes,
  selectedBadgeCode,
  isOwner,
  onSelect,
}: BadgeCollectionModalProps) {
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
