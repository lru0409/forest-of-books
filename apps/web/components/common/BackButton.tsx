'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

import { cn } from '@/lib';

// TypeScript 기본 DOM 타입에 아직 Navigation API가 없어서 쓰는 속성만 선언한다
type WindowWithNavigation = Window & { navigation?: { canGoBack: boolean } };

interface BackButtonProps {
  fallbackHref?: string; // 앞에 방문 기록이 없을 때(공유 링크로 바로 들어온 경우 등) 대신 갈 곳. 기본은 피드
  className?: string;
}

export function BackButton({ fallbackHref = '/', className }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if ((window as WindowWithNavigation).navigation?.canGoBack === false) {
      router.replace(fallbackHref);
      return;
    }
    router.back();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'text-secondary hover:text-primary focus-visible:ring-ring/50 flex w-fit cursor-pointer items-center gap-0.5 rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-3',
        className,
      )}
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      돌아가기
    </button>
  );
}
