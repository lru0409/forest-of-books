'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, UserRound } from 'lucide-react';

import { cn, savePostLoginRedirect } from '@/lib';
import { useAuthStore } from '@/store/authStore';

interface LoginButtonProps {
  placement: 'sidebar' | 'header';
}

export function LoginButton({ placement }: LoginButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated || token !== null) return null;

  const isSignInPage = pathname === '/signin';

  const handleClick = () => {
    savePostLoginRedirect();
    router.push('/signin');
  };

  if (placement === 'header') {
    if (isSignInPage) return null;

    return (
      <button
        type="button"
        onClick={handleClick}
        className="text-primary-foreground flex cursor-pointer items-center gap-0.5 rounded-md font-serif text-sm font-bold underline-offset-4 hover:underline"
      >
        로그인
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="border-primary-foreground/20 border-t pt-3">
      <button
        type="button"
        onClick={handleClick}
        aria-label="로그인"
        aria-current={isSignInPage ? 'page' : undefined}
        className={cn(
          'flex h-12 w-full cursor-pointer items-center rounded-lg px-1.5 text-left transition-colors lg:px-4 lg:py-8',
          isSignInPage
            ? 'bg-primary-foreground text-primary'
            : 'text-primary-foreground hover:bg-primary-foreground/15',
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-current/70">
          <UserRound className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="flex max-w-0 flex-1 items-center overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity] duration-300 lg:max-w-60 lg:opacity-100">
          <span className="flex flex-1 flex-col gap-0.5 pl-4">
            <span className="font-serif text-base font-bold">로그인하기</span>
            <span className="text-xs opacity-70">읽은 책을 기록하고 나눠 보세요</span>
          </span>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}
