'use client';

import { type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import { Container } from '@/components/layout';
import { COMMUNITY_SECTION_LINKS, CommunityViewTabs } from './_components';

export default function CommunityLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const tab = COMMUNITY_SECTION_LINKS.find((link) => link.href === pathname)?.value ?? null;

  return (
    <Container>
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5 xl:max-w-[1000px]">
        <CommunityViewTabs current={tab} />
        {children}
      </div>
    </Container>
  );
}
