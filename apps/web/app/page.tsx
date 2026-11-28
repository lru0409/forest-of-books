'use client';

import { Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { AuthRequiredNotice, SegmentedToggle, Spinner } from '@/components/common';
import { Container } from '@/components/layout';
import { DEFAULT_FEED_TAB, FEED_TAB_OPTIONS, type FeedTab } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import { FeedList } from './_components';

export default function CommunityPage() {
  return (
    <Suspense
      fallback={
        <Container>
          <div className="flex min-h-full items-center justify-center">
            <Spinner className="text-primary size-10" />
          </div>
        </Container>
      }
    >
      <CommunityContent />
    </Suspense>
  );
}

function CommunityContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = (() => {
    const tabParam = searchParams.get('tab');
    return FEED_TAB_OPTIONS.find((option) => option.value === tabParam)?.value ?? DEFAULT_FEED_TAB;
  })();

  const handleTabChange = (next: FeedTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === DEFAULT_FEED_TAB) params.delete('tab');
    else params.set('tab', next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <Container>
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5">
        <h1 className="text-2xl font-semibold">커뮤니티</h1>
        <SegmentedToggle
          value={tab}
          onChange={handleTabChange}
          options={FEED_TAB_OPTIONS}
          ariaLabel="피드 종류"
          fullWidth
        />
        <Feed tab={tab} />
      </div>
    </Container>
  );
}

function Feed({ tab }: { tab: FeedTab }) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="text-primary size-10" />
      </div>
    );
  }

  if (tab === 'following' && token === null) {
    return (
      <AuthRequiredNotice
        className="flex-1"
        description="로그인하고 팔로우한 사람들의 노트를 모아보세요."
      />
    );
  }

  return <FeedList tab={tab} />;
}
