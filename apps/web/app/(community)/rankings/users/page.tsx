'use client';

import Link from 'next/link';

import { Avatar, FollowButton } from '@/components/common';
import { type CommunityUser, cn, formatCount, usePopularUsers } from '@/lib';
import { RankingBoard } from '../_components/RankingBoard';

const RANKING_LIMIT = 20;

export default function UserRankingPage() {
  const users = usePopularUsers(RANKING_LIMIT);

  return (
    <RankingBoard
      status={users.status}
      items={users.items}
      emptyDescription="공개 노트를 쓴 사람이 아직 없어요."
      getKey={(user) => user.id}
      renderPodiumItem={(user, rank) => <PodiumUser user={user} rank={rank} />}
      renderRow={(user) => <UserRow user={user} />}
    />
  );
}

function PodiumUser({ user, rank }: { user: CommunityUser; rank: number }) {
  return (
    <>
      <Link
        href={`/profile/${user.id}`}
        className="group/user focus-visible:ring-ring/50 flex w-full flex-col items-center gap-2 rounded-md outline-none focus-visible:ring-3"
      >
        <Avatar
          profileImageUrl={user.profileImage}
          nickname={user.nickname}
          className={cn('border-primary/10 border shadow-md', rank === 1 ? 'size-20' : 'size-14')}
        />
        <span className="flex w-full flex-col gap-0.5">
          <span className="text-primary truncate font-serif text-[15px] font-bold group-hover/user:underline">
            {user.nickname}
          </span>
          <span className="text-secondary text-xs tabular-nums">
            팔로워 {formatCount(user.followerCount, { compact: true })}
          </span>
        </span>
      </Link>
      <FollowButton
        userId={user.id}
        nickname={user.nickname}
        initialIsFollowing={user.isFollowing}
      />
    </>
  );
}

function UserRow({ user }: { user: CommunityUser }) {
  return (
    <>
      <Link
        href={`/profile/${user.id}`}
        className="focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-md outline-none focus-visible:ring-3"
      >
        <Avatar
          profileImageUrl={user.profileImage}
          nickname={user.nickname}
          className="border-primary/10 size-10 shrink-0 border shadow-none"
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-primary truncate font-serif text-base font-bold">
            {user.nickname}
          </span>
          <span className="text-secondary truncate text-xs">
            팔로워 {formatCount(user.followerCount, { compact: true })}
          </span>
        </span>
      </Link>
      <FollowButton
        userId={user.id}
        nickname={user.nickname}
        initialIsFollowing={user.isFollowing}
      />
    </>
  );
}
