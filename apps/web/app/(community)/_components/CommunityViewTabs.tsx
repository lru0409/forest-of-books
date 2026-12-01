'use client';

import Link from 'next/link';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { cn } from '@/lib';

export type CommunitySection = 'feed' | 'books' | 'users';

export const COMMUNITY_SECTION_LINKS: { value: CommunitySection; label: string; href: string }[] = [
  { value: 'feed', label: '피드', href: '/' },
  { value: 'books', label: '인기 책', href: '/rankings/books' },
  { value: 'users', label: '추천 유저', href: '/rankings/users' },
];

interface CommunityViewTabsProps {
  current: CommunitySection | null;
  trailing?: ReactNode; // 탭 줄 오른쪽 끝에 붙는 요소
}

// 피드/인기 책/추천 유저를 오가는 상단 탭
export function CommunityViewTabs({ current, trailing }: CommunityViewTabsProps) {
  const linkRefs = useRef(new Map<CommunitySection, HTMLAnchorElement>());
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [canAnimate, setCanAnimate] = useState(false);

  useLayoutEffect(() => {
    const link = current ? linkRefs.current.get(current) : undefined;
    if (!link) {
      setIndicator(null);
      return;
    }

    const measure = () => setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
    measure();

    const observer = new ResizeObserver(measure);
    linkRefs.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [current]);

  useLayoutEffect(() => {
    if (indicator && !canAnimate) {
      const frame = requestAnimationFrame(() => setCanAnimate(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [indicator, canAnimate]);

  return (
    <div className="border-primary/15 flex items-end justify-between gap-4 border-b">
      <nav aria-label="커뮤니티 보기" className="relative flex gap-6">
        {COMMUNITY_SECTION_LINKS.map((link) => {
          const isActive = link.value === current;
          return (
            <Link
              key={link.value}
              ref={(element) => {
                if (element) linkRefs.current.set(link.value, element);
                else linkRefs.current.delete(link.value);
              }}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'focus-visible:ring-ring/50 -mb-px rounded-t-md pb-2.5 font-serif text-lg font-bold transition-colors outline-none focus-visible:ring-3',
                isActive ? 'text-primary' : 'text-primary/40 hover:text-primary/70',
              )}
            >
              {link.label}
            </Link>
          );
        })}
        {indicator && (
          <span
            aria-hidden="true"
            className={cn(
              'bg-primary absolute -bottom-px left-0 h-0.5 rounded-full',
              canAnimate &&
                'transition-[transform,width] duration-300 ease-out motion-reduce:transition-none',
            )}
            style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
          />
        )}
      </nav>
      {trailing && <div className="shrink-0 pb-2.5">{trailing}</div>}
    </div>
  );
}
