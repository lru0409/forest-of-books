import Link from 'next/link';

import { Avatar, FollowButton } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import { type CommunityUser, formatCount } from '@/lib';

// 패널용 추천 유저 목록
export function PopularUserList({ items }: { items: CommunityUser[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((user) => (
        <li key={user.id}>
          <PopularUserItem user={user} />
        </li>
      ))}
    </ul>
  );
}

function PopularUserItem({ user }: { user: CommunityUser }) {
  return (
    <div className="hover:bg-primary/5 -mx-2 flex h-14 items-center gap-3 rounded-xl px-2 transition-colors">
      <Link
        href={`/profile/${user.id}`}
        className="focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3"
      >
        <Avatar
          profileImageUrl={user.profileImage}
          nickname={user.nickname}
          className="border-primary/10 size-10 shrink-0 border shadow-none"
        />
        <div className="min-w-0">
          <p className="text-primary truncate font-serif text-[15px] font-bold">{user.nickname}</p>
          <p className="text-secondary text-xs tabular-nums">
            팔로워 {formatCount(user.followerCount, { compact: true })}
          </p>
        </div>
      </Link>
      <FollowButton
        userId={user.id}
        nickname={user.nickname}
        initialIsFollowing={user.isFollowing}
      />
    </div>
  );
}

export function PopularUserListSkeleton({ count }: { count: number }) {
  return (
    <div
      role="status"
      aria-label="추천 유저를 불러오는 중"
      className="animate-shimmer flex flex-col gap-1"
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex h-14 items-center gap-2.5">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-7 w-15" />
        </div>
      ))}
    </div>
  );
}
