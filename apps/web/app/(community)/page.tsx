'use client';

import { Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { AuthRequiredNotice, SegmentedToggle, SegmentedToggleSkeleton } from '@/components/common';
import { DEFAULT_FEED_TAB, FEED_TAB_OPTIONS, type FeedTab } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import { CommunityPanel, FeedList, FeedListSkeleton } from './_components';

export default function CommunityPage() {
  return (
    <div className="flex flex-1 gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Suspense
          fallback={
            <>
              <SegmentedToggleSkeleton />
              <FeedListSkeleton />
            </>
          }
        >
          <FeedSection />
        </Suspense>
      </div>
      <CommunityPanel />
    </div>
  );
}

function FeedSection() {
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
    <>
      <SegmentedToggle
        value={tab}
        onChange={handleTabChange}
        options={FEED_TAB_OPTIONS}
        ariaLabel="피드 종류"
        fullWidth
      />
      <Feed tab={tab} />
    </>
  );
}

function Feed({ tab }: { tab: FeedTab }) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return <FeedListSkeleton />;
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
