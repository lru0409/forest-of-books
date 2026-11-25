'use client';

import Link from 'next/link';

import { type FeedItemUser, formatRelativeTime } from '@/lib';
import { useAuthStore } from '@/store/authStore';

import { Avatar } from '../Avatar';
import { FollowButton } from '../FollowButton';

interface NoteCardHeaderProps {
  user: FeedItemUser;
  createdAt: string;
}

// 작성자와 작성 시각, 팔로우 버튼
export function NoteCardHeader({ user, createdAt }: NoteCardHeaderProps) {
  const isOwn = useAuthStore((state) => state.user?.id) === user.id;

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
        <FollowButton
          userId={user.id}
          nickname={user.nickname}
          initialIsFollowing={user.isFollowing}
          className="relative z-10"
        />
      )}
    </header>
  );
}
