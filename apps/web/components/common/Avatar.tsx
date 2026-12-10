import { Award, Plus, User } from 'lucide-react';

import { BADGE_MAP } from '@/lib';
import { cn } from '@/lib/utils';

interface AvatarProps {
  profileImageUrl: string;
  nickname: string;
  badgeCode?: string | null;
  emptyBadgeSlot?: 'select' | 'view'; // 대표 뱃지가 없을 때 빈 슬롯 (select: 본인, view: 타인)
  onClickBadge?: () => void;
  className?: string;
}

export function Avatar({
  profileImageUrl,
  nickname,
  badgeCode,
  emptyBadgeSlot,
  onClickBadge,
  className,
}: AvatarProps) {
  const badge = badgeCode ? BADGE_MAP.get(badgeCode) : undefined;

  return (
    <div className="relative">
      {profileImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={profileImageUrl}
          alt={nickname}
          className={cn('size-10 rounded-full object-cover shadow-md', className)}
        />
      ) : (
        <div
          className={cn(
            'bg-background text-primary flex size-10 items-center justify-center rounded-full shadow-md',
            className,
          )}
        >
          <User className="size-2/5" />
        </div>
      )}

      {badge && (
        <button
          type="button"
          aria-label="뱃지 콜렉션 보기"
          onClick={onClickBadge}
          className="absolute right-0 bottom-0 flex size-12 cursor-pointer items-center justify-center rounded-full border-3"
          style={{ backgroundImage: badge.bgGradient }}
        >
          <badge.icon className="size-6 text-white" />
        </button>
      )}

      {!badge && emptyBadgeSlot && (
        <button
          type="button"
          aria-label={emptyBadgeSlot === 'select' ? '대표 뱃지 선택하기' : '뱃지 콜렉션 보기'}
          title={emptyBadgeSlot === 'select' ? '대표 뱃지 선택하기' : undefined}
          onClick={onClickBadge}
          className="group bg-primary absolute right-0 bottom-0 flex size-12 cursor-pointer rounded-full border-3"
        >
          <span className="flex size-full items-center justify-center rounded-full border-2 border-dashed border-white/70 bg-white/15 transition-colors group-hover:border-white group-hover:bg-white/30">
            {emptyBadgeSlot === 'select' ? (
              <Plus className="size-5 text-white" strokeWidth={2.5} />
            ) : (
              <Award className="size-5 text-white/70" />
            )}
          </span>
        </button>
      )}
    </div>
  );
}
