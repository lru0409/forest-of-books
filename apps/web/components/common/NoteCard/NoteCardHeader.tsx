'use client';

import Link from 'next/link';

import { type FeedItemUser, cn, formatRelativeTime, useFollowToggle } from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useAuthStore } from '@/store/authStore';

import { Avatar } from '../Avatar';

interface NoteCardHeaderProps {
  user: FeedItemUser;
  createdAt: string;
}

// 작성자와 작성 시각, 팔로우 버튼
export function NoteCardHeader({ user, createdAt }: NoteCardHeaderProps) {
  const token = useAuthStore((state) => state.token);
  const isOwn = useAuthStore((state) => state.user?.id) === user.id;
  const { showLoginRequired, showActionFailed, showUserNotFound } = useCommonDialog();

  const { isFollowing, isPending, toggleFollow } = useFollowToggle({
    userId: user.id,
    initialIsFollowing: user.isFollowing,
    onError: ({ statusCode, action }) => {
      if (statusCode === 404) showUserNotFound();
      else showActionFailed(action === 'follow' ? '팔로우' : '언팔로우');
    },
  });

  const handleFollowClick = () => {
    if (!token) {
      showLoginRequired();
      return;
    }
    void toggleFollow();
  };

  return (
    <header className="flex items-center gap-3">
      <Link
        href={`/profile/${user.id}`}
        className="group/author focus-visible:ring-ring/50 relative z-10 flex min-w-0 flex-1 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3"
      >
        <Avatar
          profileImageUrl={user.profileImage}
          nickname={user.nickname}
          className="border-primary/10 size-8 border shadow-none"
        />
        <span className="truncate text-sm font-semibold group-hover/author:underline">
          {user.nickname}
        </span>
        <time
          dateTime={createdAt}
          suppressHydrationWarning
          className="text-secondary shrink-0 text-xs"
        >
          {formatRelativeTime(createdAt)}
        </time>
      </Link>
      {!isOwn && (
        <button
          type="button"
          aria-label={isFollowing ? `${user.nickname}님 언팔로우` : `${user.nickname}님 팔로우`}
          aria-pressed={isFollowing}
          disabled={isPending}
          onClick={handleFollowClick}
          className={cn(
            'focus-visible:ring-ring/50 relative z-10 shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50',
            isFollowing
              ? 'bg-primary/5 text-secondary hover:bg-primary/10 hover:text-primary'
              : 'bg-primary-foreground/50 text-primary hover:bg-primary-foreground',
          )}
        >
          {isFollowing ? '팔로잉' : '팔로우'}
        </button>
      )}
    </header>
  );
}
