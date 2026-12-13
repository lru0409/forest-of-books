'use client';

import { useEffect, useState, type RefObject } from 'react';

// 스크롤 컨테이너가 맨 위에서 내려갔는지 알려준다.
export function useIsScrolled(ref: RefObject<HTMLElement | null>): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleScroll = () => setIsScrolled(el.scrollTop > 0);
    handleScroll();
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [ref]);

  return isScrolled;
}
