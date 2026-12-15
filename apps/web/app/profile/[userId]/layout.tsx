import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import type { PublicUserProfile } from '@/lib/types/user';
import {
  TITLE_TEMPLATE,
  buildOpenGraph,
  buildPageMetadata,
  fetchPublicData,
  truncateDescription,
} from '@/lib/metadata';

interface UserProfileLayoutProps {
  params: Promise<{ userId: string }>;
}

export async function generateMetadata({ params }: UserProfileLayoutProps): Promise<Metadata> {
  const { userId } = await params;
  const user = await fetchPublicData<PublicUserProfile>(`/users/${encodeURIComponent(userId)}`);
  if (!user) return buildPageMetadata('프로필');

  const title = `${user.nickname}님의 프로필`;
  const followStats = `팔로워 ${user.followerCount}명 · 팔로잉 ${user.followingCount}명`;
  const description = truncateDescription(user.bio ? `${followStats} · ${user.bio}` : followStats);

  return {
    title: { default: title, template: TITLE_TEMPLATE },
    description,
    openGraph: buildOpenGraph({ title, description, image: user.profileImage, type: 'profile' }),
  };
}

export default function UserProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
