import Link from 'next/link';
import { AlertCircle, UserRoundX } from 'lucide-react';

import { Avatar, Spinner } from '@/components/common';
import { Modal } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { type FollowUser, useFollowToggle } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import { useDialog } from '@/context/dialog';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useFollowList } from './useFollowList';

interface FollowListModalProps {
  userId: string;
  mode: 'followers' | 'following';
  isOwner: boolean;
  onProfileRefresh: () => void;
}

export function FollowListModal(props: FollowListModalProps) {
  return (
    <Modal
      title={props.mode === 'followers' ? '팔로워' : '팔로잉'}
      content={<FollowListBody {...props} />}
    />
  );
}

function FollowListBody({ userId, mode, isOwner, onProfileRefresh }: FollowListModalProps) {
  const { items, viewState, isLoadingMore, hasMore, sentinelRef, patchItem } = useFollowList(
    userId,
    mode,
  );

  return (
    <div className="h-96 max-h-[60vh] overflow-y-auto">
      {viewState === 'loading' && <FollowListSkeleton />}

      {viewState === 'error' && (
        <FollowListStatus
          icon={<AlertCircle className="size-8" strokeWidth={1.6} aria-hidden="true" />}
          description={'목록을 불러오지 못했어요.\n잠시 후 다시 시도해주세요.'}
        />
      )}

      {viewState === 'empty' && (
        <FollowListStatus
          icon={<UserRoundX className="size-8" strokeWidth={1.6} aria-hidden="true" />}
          description={mode === 'followers' ? '팔로워가 없어요' : '팔로잉이 없어요'}
        />
      )}

      {viewState === 'results' && (
        <div className="flex flex-col gap-1">
          {items.map((item) => (
            <FollowListRow
              key={item.id}
              item={item}
              isOwner={isOwner}
              onToggle={patchItem}
              onProfileRefresh={onProfileRefresh}
            />
          ))}
          {hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-3">
              {isLoadingMore && <Spinner className="text-muted-foreground size-4" />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FollowListStatus({ icon, description }: { icon?: React.ReactNode; description: string }) {
  return (
    <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-3 text-center text-sm">
      {icon}
      <p className="whitespace-pre-line">{description}</p>
    </div>
  );
}

function FollowListRow({
  item,
  isOwner,
  onToggle,
  onProfileRefresh,
}: {
  item: FollowUser;
  isOwner: boolean;
  onToggle: (userId: string, isFollowing: boolean) => void;
  onProfileRefresh: () => void;
}) {
  const { closeDialog, closeAllDialogs } = useDialog();
  const { showUserNotFound, showActionFailed } = useCommonDialog();
  const isLoggedIn = useAuthStore((state) => state.token !== null);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isSelf = currentUserId === item.id;

  const { isFollowing, isPending, toggleFollow } = useFollowToggle({
    userId: item.id,
    initialIsFollowing: item.isFollowing,
    onChange: (next) => {
      onToggle(item.id, next);
      // 내 팔로잉 수는 내 프로필 카드에만 보임
      if (isOwner) onProfileRefresh();
    },
    onError: ({ statusCode, action }) => {
      if (statusCode === 404) {
        onProfileRefresh();
        // 삭제된 유저가 목록에 남아 있으므로 목록 모달까지 닫음
        showUserNotFound(closeAllDialogs);
        return;
      }
      showActionFailed(action === 'follow' ? '팔로우' : '언팔로우');
    },
  });

  return (
    <div className="hover:bg-primary/8 relative flex items-center gap-3 rounded-lg p-2">
      <Link
        href={`/profile/${item.id}`}
        onClick={closeDialog}
        className="flex min-w-0 flex-1 items-center gap-3 after:absolute after:inset-0"
      >
        <Avatar profileImageUrl={item.profileImage} nickname={item.nickname} className="size-10" />

        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-semibold">{item.nickname}</p>
          {item.bio && <p className="text-muted-foreground truncate text-xs">{item.bio}</p>}
        </div>
      </Link>

      {isLoggedIn && !isSelf && (
        <Button
          type="button"
          variant={isFollowing ? 'secondary' : 'default'}
          size="xs"
          className="relative z-10 min-w-16"
          isLoading={isPending}
          onClick={toggleFollow}
        >
          {isFollowing ? '언팔로우' : '팔로우'}
        </Button>
      )}

      {isSelf && (
        <div className="bg-primary/10 text-primary rounded-full px-2 py-1.5 text-xs font-bold">
          나
        </div>
      )}
    </div>
  );
}

const SKELETON_COUNT = 6;

function FollowListSkeleton() {
  return (
    <div
      role="status"
      aria-label="목록을 불러오는 중"
      className="animate-shimmer flex flex-col gap-1"
    >
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div key={index} className="flex items-center gap-3 p-2">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
