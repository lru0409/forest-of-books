'use client';

import { use, useEffect, useState } from 'react';
import { TriangleAlert, UserRoundX } from 'lucide-react';

import { type LibraryEntryListItem, type PublicUserProfile, type RequestStatus } from '@/lib';
import { Container } from '@/components/layout';
import { BackButton, StatusNotice } from '@/components/common';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import LibraryService from '@/services/library';
import { BookList, BookListSkeleton } from './_components/BookList';
import { ProfileCard, ProfileCardSkeleton } from './_components/ProfileCard';
import { useProfile } from './useProfile';

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = use(params);

  const token = useAuthStore((state) => state.token);
  const isAuthStoreHydrated = useAuthStore((state) => state.hasHydrated);
  const { user, status: profileStatus, isOwner, refresh, markNotFound } = useProfile(userId);

  const [items, setItems] = useState<LibraryEntryListItem[]>([]);
  const [itemsStatus, setItemsStatus] = useState<RequestStatus>('loading');

  useEffect(() => {
    if (!isAuthStoreHydrated) return;

    setItemsStatus('loading');
    const request = isOwner
      ? LibraryService.getMyLibrary(token as string)
      : LibraryService.getUserLibrary(userId, token);
    request.then((result) => {
      if (result.isSuccess) {
        setItems(result.data);
        setItemsStatus('success');
      } else if (isOwner && result.statusCode === 401) {
        // apiRequest가 이미 로그아웃 처리 → isOwner가 바뀌어 effect가 게스트 기준으로 재실행됨
        return;
      } else {
        setItemsStatus('error');
      }
    });
  }, [userId, token, isOwner, isAuthStoreHydrated]);

  if (profileStatus === 'notFound') {
    return (
      <Container>
        <StatusNotice
          className="h-full"
          icon={
            <UserRoundX className="text-primary size-14" strokeWidth={1.6} aria-hidden="true" />
          }
          title="유저를 찾을 수 없어요"
          description="삭제되었거나 존재하지 않는 계정이에요."
        />
      </Container>
    );
  }

  if (profileStatus === 'error' || itemsStatus === 'error') {
    return (
      <Container>
        <StatusNotice
          className="h-full"
          icon={
            <TriangleAlert className="text-primary size-14" strokeWidth={1.6} aria-hidden="true" />
          }
          title="프로필을 불러오지 못했어요"
          description="잠시 후 다시 시도해주세요."
        />
      </Container>
    );
  }

  if (!user || profileStatus === 'loading' || itemsStatus === 'loading') {
    return (
      <Container>
        {isAuthStoreHydrated && !isOwner && <BackButton fallbackHref="/" className="mb-5" />}
        <ProfileContentSkeleton />
      </Container>
    );
  }

  return (
    <Container>
      {!isOwner && <BackButton fallbackHref="/" className="mb-5" />}
      <ProfileContent
        user={user}
        items={items}
        isOwner={isOwner}
        onUserNotFound={markNotFound}
        onProfileRefresh={refresh}
      />
    </Container>
  );
}

interface ProfileContentProps {
  user: PublicUserProfile;
  items: LibraryEntryListItem[];
  isOwner: boolean;
  onUserNotFound: () => void;
  onProfileRefresh: () => void;
}

function ProfileContent({
  user,
  items,
  isOwner,
  onUserNotFound,
  onProfileRefresh,
}: ProfileContentProps) {
  const isEmpty = items.length === 0;

  return (
    <div
      className={cn(
        'flex min-h-200 flex-col gap-5 xl:flex-row xl:items-start xl:gap-8',
        isEmpty && 'xl:h-full',
      )}
    >
      <div className="w-full xl:sticky xl:top-0 xl:w-74 xl:min-w-74">
        <ProfileCard
          user={user}
          isOwner={isOwner}
          bookCount={items.length}
          onUserNotFound={onUserNotFound}
          onProfileRefresh={onProfileRefresh}
        />
      </div>
      <div className={cn('flex flex-1 flex-col', isEmpty && 'xl:h-full')}>
        <BookList items={items} isOwner={isOwner} />
      </div>
    </div>
  );
}

export function ProfileContentSkeleton() {
  return (
    <div
      role="status"
      aria-label="프로필을 불러오는 중"
      className="flex min-h-200 flex-col gap-5 xl:flex-row xl:items-start xl:gap-8"
    >
      <div className="w-full xl:w-74 xl:min-w-74">
        <ProfileCardSkeleton />
      </div>
      <div className="flex flex-1 flex-col">
        <BookListSkeleton />
      </div>
    </div>
  );
}
