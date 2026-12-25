'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, GenreBadge } from '@/components/common';
import { type Badge, type PublicUserProfile, formatCount, useFollowToggle } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import BadgesService from '@/services/badges';
import { useDialog } from '@/context/dialog';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { BadgeCollectionModal } from './BadgeCollectionModal';
import { FollowListModal } from './FollowListModal';

interface ProfileCardProps {
  user: PublicUserProfile;
  isOwner: boolean;
  bookCount: number;
  onUserNotFound: () => void;
  onProfileRefresh: () => void;
}

export function ProfileCard({
  user,
  isOwner,
  bookCount,
  onUserNotFound,
  onProfileRefresh,
}: ProfileCardProps) {
  const { openDialog, closeDialog } = useDialog();
  const token = useAuthStore((state) => state.token);
  const isLoggedIn = token !== null;
  const { showActionFailed } = useCommonDialog();

  const [selectedBadgeCode, setSelectedBadgeCode] = useState(user.selectedBadgeCode);

  const handleSelectBadge = async (badge: Badge) => {
    if (!token) return;
    const badgeCode = badge.code === selectedBadgeCode ? null : badge.code;
    const result = await BadgesService.selectBadge(badgeCode, token);
    if (result.isSuccess) {
      setSelectedBadgeCode(badgeCode);
      closeDialog();
    } else if (result.statusCode !== 401) {
      showActionFailed('대표 뱃지 변경');
    }
  };

  const handleOpenBadges = () => {
    openDialog(
      <BadgeCollectionModal
        userId={user.id}
        selectedBadgeCode={selectedBadgeCode}
        isOwner={isOwner}
        onSelect={handleSelectBadge}
      />,
    );
  };

  return (
    <div className="bg-primary relative flex flex-col items-center rounded-3xl px-4 pt-8 pb-4 text-center shadow-lg">
      {isOwner && (
        <Link
          href="/profile/edit"
          aria-label="프로필 수정"
          className="text-primary-foreground hover:bg-primary-foreground/20 absolute top-3 right-3 flex size-8 items-center justify-center rounded-full transition-colors"
        >
          <Pencil className="size-4" aria-hidden="true" />
        </Link>
      )}
      <div className="mb-3.5">
        <Avatar
          profileImageUrl={user.profileImage}
          nickname={user.nickname}
          className="size-36"
          badgeCode={selectedBadgeCode}
          emptyBadgeSlot={isOwner ? 'select' : 'view'}
          onClickBadge={handleOpenBadges}
        />
      </div>

      <div className="mb-6 flex flex-col gap-0.5">
        <p className="text-background font-serif text-xl font-bold">{user.nickname}</p>
        {user.bio && <p className="text-primary-foreground text-sm">&quot;{user.bio}&quot;</p>}
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="flex justify-between gap-2">
          <div className="flex-1 rounded-xl bg-black/30 py-3">
            <p className="text-primary-foreground mb-1 text-xs">등록한 책</p>
            <b className="font-serif text-lg font-extrabold text-white">
              {formatCount(bookCount, { compact: true })}
            </b>
          </div>
          <button
            type="button"
            className="flex-1 cursor-pointer rounded-xl bg-black/30 py-3"
            onClick={() =>
              openDialog(
                <FollowListModal
                  userId={user.id}
                  mode="followers"
                  isOwner={isOwner}
                  onProfileRefresh={onProfileRefresh}
                />,
              )
            }
          >
            <p className="text-primary-foreground mb-1 text-xs">팔로워</p>
            <b className="font-serif text-lg font-extrabold text-white">
              {formatCount(user.followerCount, { compact: true })}
            </b>
          </button>
          <button
            type="button"
            className="flex-1 cursor-pointer rounded-xl bg-black/30 py-3"
            onClick={() =>
              openDialog(
                <FollowListModal
                  userId={user.id}
                  mode="following"
                  isOwner={isOwner}
                  onProfileRefresh={onProfileRefresh}
                />,
              )
            }
          >
            <p className="text-primary-foreground mb-1 text-xs">팔로잉</p>
            <b className="font-serif text-lg font-extrabold text-white">
              {formatCount(user.followingCount, { compact: true })}
            </b>
          </button>
        </div>

        {user.preferredGenres.length > 0 && (
          <div className="flex-1 rounded-xl bg-black/30 p-3">
            <p className="text-primary-foreground mb-2.5 text-xs">선호 장르</p>
            <div className="flex flex-wrap justify-center gap-2">
              {user.preferredGenres.map((genre) => (
                <GenreBadge key={genre} genre={genre} />
              ))}
            </div>
          </div>
        )}
      </div>

      {isLoggedIn && !isOwner && (
        <div className="mt-6 flex w-full gap-2">
          <ProfileActions
            userId={user.id}
            isFollowing={user.isFollowing}
            onUserNotFound={onUserNotFound}
            onProfileRefresh={onProfileRefresh}
          />
        </div>
      )}
    </div>
  );
}

const ProfileActions = ({
  userId,
  isFollowing: initialIsFollowing,
  onUserNotFound,
  onProfileRefresh,
}: {
  userId: string;
  isFollowing: boolean;
  onUserNotFound: () => void;
  onProfileRefresh: () => void;
}) => {
  const { showUserNotFound, showActionFailed } = useCommonDialog();

  const { isFollowing, isPending, toggleFollow } = useFollowToggle({
    userId,
    initialIsFollowing,
    onChange: onProfileRefresh,
    onError: ({ statusCode, action }) => {
      if (statusCode === 404) {
        // 삭제된 유저라서 팔로우할 수 없으므로 화면도 not-found로 바꿈
        onUserNotFound();
        showUserNotFound();
        return;
      }
      showActionFailed(action === 'follow' ? '팔로우' : '언팔로우');
    },
  });

  if (isFollowing) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className="min-h-10.5 flex-1"
        isLoading={isPending}
        onClick={toggleFollow}
      >
        언팔로우
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      className="text-primary bg-background min-h-10.5 flex-1 hover:bg-white"
      isLoading={isPending}
      onClick={toggleFollow}
    >
      팔로우
    </Button>
  );
};

export function ProfileCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-shimmer bg-primary flex flex-col items-center rounded-3xl px-4 pt-8 pb-4 shadow-lg [--shimmer-color:var(--primary)]"
    >
      <Skeleton className="mb-3.5 size-36 rounded-full bg-white/15" />

      <div className="mb-6 flex w-full flex-col items-center gap-2">
        <Skeleton className="h-6 w-28 bg-white/15" />
        <Skeleton className="h-4 w-44 bg-white/15" />
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="flex gap-2">
          <Skeleton className="h-18 flex-1 rounded-xl bg-white/15" />
          <Skeleton className="h-18 flex-1 rounded-xl bg-white/15" />
          <Skeleton className="h-18 flex-1 rounded-xl bg-white/15" />
        </div>
        <Skeleton className="h-20 rounded-xl bg-white/15" />
      </div>
    </div>
  );
}
