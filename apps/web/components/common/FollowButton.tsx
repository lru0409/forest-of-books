'use client';

import { cn, useFollowToggle } from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useAuthStore } from '@/store/authStore';

interface FollowButtonProps {
  userId: string;
  nickname: string;
  initialIsFollowing: boolean;
  className?: string;
}

// 피드 카드, 추천 유저처럼 목록 안에서 쓰는 팔로우 토글 버튼. 비로그인이면 로그인 안내를 띄운다.
export function FollowButton({
  userId,
  nickname,
  initialIsFollowing,
  className,
}: FollowButtonProps) {
  const token = useAuthStore((state) => state.token);
  const { showLoginRequired, showActionFailed, showUserNotFound } = useCommonDialog();

  const { isFollowing, isPending, toggleFollow } = useFollowToggle({
    userId,
    initialIsFollowing,
    onError: ({ statusCode, action }) => {
      if (statusCode === 404) showUserNotFound();
      else showActionFailed(action === 'follow' ? '팔로우' : '언팔로우');
    },
  });

  const handleClick = () => {
    if (!token) {
      showLoginRequired();
      return;
    }
    void toggleFollow();
  };

  return (
    <button
      type="button"
      aria-label={isFollowing ? `${nickname}님 언팔로우` : `${nickname}님 팔로우`}
      aria-pressed={isFollowing}
      disabled={isPending}
      onClick={handleClick}
      className={cn(
        'focus-visible:ring-ring/50 shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50',
        isFollowing
          ? 'bg-primary/5 text-secondary enabled:hover:bg-primary/10 enabled:hover:text-primary'
          : 'bg-primary-foreground/50 text-primary enabled:hover:bg-primary-foreground',
        className,
      )}
    >
      {isFollowing ? '팔로잉' : '팔로우'}
    </button>
  );
}
