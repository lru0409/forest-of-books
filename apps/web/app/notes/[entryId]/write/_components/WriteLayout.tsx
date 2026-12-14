import { useRef, type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';

import { cn, useIsScrolled } from '@/lib';

interface WriteLayoutProps {
  onExit: () => void;
  actions?: ReactNode; // 상단 바 오른쪽 (임시저장 상태, 저장 버튼)
  children: ReactNode;
}

export function WriteLayout({ onExit, actions, children }: WriteLayoutProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrolled = useIsScrolled(scrollRef);

  return (
    <div
      ref={scrollRef}
      className="flex h-dvh flex-col overflow-y-auto [--note-toolbar-offset:calc(3.5rem-1px)] [scrollbar-gutter:stable]"
    >
      <header
        className={cn(
          'bg-background sticky top-0 z-20 shrink-0 border-b transition-colors',
          isScrolled ? 'border-primary/15' : 'border-transparent',
        )}
      >
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-2 px-6">
          <button
            type="button"
            onClick={onExit}
            className="-ml-1 flex cursor-pointer items-center gap-0.5 text-sm font-medium transition-colors hover:font-bold"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            나가기
          </button>
          {actions}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 pb-10">{children}</div>
    </div>
  );
}
