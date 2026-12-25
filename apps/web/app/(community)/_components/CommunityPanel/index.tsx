'use client';

import Link from 'next/link';
import { type ReactNode } from 'react';
import { BookOpen, ChevronRight, TriangleAlert, UsersRound } from 'lucide-react';

import { StatusNotice } from '@/components/common';
import { cn, type RequestStatus, useMediaQuery } from '@/lib';
import { usePopularBooks, usePopularUsers } from '../../_hooks/usePopularLists';
import { PopularBookList, PopularBookListSkeleton } from './PopularBookList';
import { PopularUserList, PopularUserListSkeleton } from './PopularUserList';

const PANEL_LIMIT = 5;

// 넓은 화면의 피드 오른쪽에 붙는 인기 책·추천 유저 패널
export function CommunityPanel() {
  const isWide = useMediaQuery('xl');
  const books = usePopularBooks(PANEL_LIMIT, { enabled: isWide });
  const users = usePopularUsers(PANEL_LIMIT, { enabled: isWide });

  return (
    <aside
      aria-label="커뮤니티 순위"
      className="sticky top-0 hidden w-72 shrink-0 flex-col gap-4 self-start xl:flex [@media(max-height:899px)]:static"
    >
      <PanelSection
        title="인기 책"
        status={books.status}
        items={books.items}
        moreHref="/rankings/books"
        description="최근 30일 공개 노트 기준"
        bodyClassName="h-94"
        skeleton={<PopularBookListSkeleton count={PANEL_LIMIT} />}
        emptyNotice={{
          icon: <BookOpen className="text-primary size-6" strokeWidth={1.6} aria-hidden="true" />,
          title: '아직 인기 책이 없어요',
          description: '최근 30일 동안 공개된 노트가 없어요.',
        }}
      >
        {(items) => <PopularBookList items={items} />}
      </PanelSection>
      <PanelSection
        title="추천 유저"
        status={users.status}
        items={users.items}
        moreHref="/rankings/users"
        bodyClassName="h-74"
        skeleton={<PopularUserListSkeleton count={PANEL_LIMIT} />}
        emptyNotice={{
          icon: <UsersRound className="text-primary size-6" strokeWidth={1.6} aria-hidden="true" />,
          title: '아직 추천할 유저가 없어요',
          description: '공개 노트를 쓴 사람이 생기면 보여드릴게요.',
        }}
      >
        {(items) => <PopularUserList items={items} />}
      </PanelSection>
    </aside>
  );
}

interface PanelSectionProps<T> {
  title: string;
  status: RequestStatus;
  items: T[];
  moreHref: string;
  description?: string;
  bodyClassName: string;
  skeleton: ReactNode;
  emptyNotice: { icon: ReactNode; title: string; description: string };
  children: (items: T[]) => ReactNode;
}

// 패널의 카드 하나. 제목, 더 보기 링크, 목록 영역의 불러오는 중/실패/빈 상태를 맡는다
function PanelSection<T>({
  title,
  status,
  items,
  moreHref,
  description,
  bodyClassName,
  skeleton,
  emptyNotice,
  children,
}: PanelSectionProps<T>) {
  return (
    <section className="border-primary/10 rounded-2xl border bg-white px-5 py-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-primary font-serif text-lg font-bold">{title}</h2>
        <Link
          href={moreHref}
          className="text-secondary hover:text-primary focus-visible:ring-ring/50 flex items-center rounded-md text-xs font-semibold transition-colors outline-none focus-visible:ring-3"
        >
          더 보기
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      {description && <p className="text-secondary -mt-1.5 mb-2 text-xs">{description}</p>}
      <div className={cn('flex flex-col', bodyClassName)}>
        {(status === 'idle' || status === 'loading') && skeleton}
        {status === 'error' && (
          <StatusNotice
            size="sm"
            className="flex-1 break-keep"
            icon={
              <TriangleAlert className="text-primary size-6" strokeWidth={1.6} aria-hidden="true" />
            }
            title="불러오지 못했어요"
            description="잠시 후 다시 시도해주세요."
          />
        )}
        {status === 'success' && items.length === 0 && (
          <StatusNotice size="sm" className="flex-1 break-keep" {...emptyNotice} />
        )}
        {status === 'success' && items.length > 0 && children(items)}
      </div>
    </section>
  );
}
