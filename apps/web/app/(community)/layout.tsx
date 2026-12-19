'use client';

import { type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Info } from 'lucide-react';

import { BackButton } from '@/components/common';
import { Container } from '@/components/layout';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { COMMUNITY_SECTION_LINKS, type CommunitySection, CommunityViewTabs } from './_components';

export default function CommunityLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const section = COMMUNITY_SECTION_LINKS.find((link) => link.href === pathname);
  const tab = section?.value ?? null;

  return (
    <Container>
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5 xl:max-w-[1000px]">
        {/* 피드·순위 화면은 탭을, 포스트·책 상세처럼 그 아래 단계 화면은 돌아가기를 보여준다 */}
        {section ? (
          <>
            <h1 className="sr-only">{section.label}</h1>
            <CommunityViewTabs
              current={tab}
              trailing={tab && <RankingCriteriaPopover tab={tab} />}
            />
          </>
        ) : (
          <div className="mx-auto w-full max-w-2xl">
            <BackButton fallbackHref="/" />
          </div>
        )}
        {children}
      </div>
    </Container>
  );
}

// '기준' 말풍선에 보여줄 순위 매기는 방식. 순위 탭에만 있고 피드는 비워 둔다
const RANKING_CRITERIA: Partial<Record<CommunitySection, string>> = {
  books: '최근 30일 동안 쓰인 공개 노트의 좋아요를 책별로 더해 순위를 매겨요.',
  users: '공개 노트를 쓴 사람 중 팔로워가 많은 순서예요.',
};

// 순위를 어떻게 매겼는지 눌러서 확인하는 '기준' 말풍선
function RankingCriteriaPopover({ tab }: { tab: CommunitySection }) {
  const criteria = RANKING_CRITERIA[tab];
  if (!criteria) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="text-primary/70 hover:text-primary focus-visible:ring-ring/50 flex cursor-pointer items-center gap-1 rounded-md font-serif text-sm font-semibold transition-colors outline-none focus-visible:ring-3"
        >
          <Info className="size-4" aria-hidden="true" />
          기준
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="text-primary z-30 w-72 rounded-xl p-3.5 font-serif text-[15px] leading-relaxed break-keep"
      >
        {criteria}
      </PopoverContent>
    </Popover>
  );
}
