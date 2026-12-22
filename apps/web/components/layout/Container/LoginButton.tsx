'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, UserRound } from 'lucide-react';

import { GUEST_ONLY_ROUTES, matchRoute, savePostLoginRedirect } from '@/lib';
import { useAuthStore } from '@/store/authStore';

interface LoginButtonProps {
  placement: 'sidebar' | 'header';
}

export function LoginButton({ placement }: LoginButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const isGuestOnlyPage = GUEST_ONLY_ROUTES.some((route) => matchRoute(pathname, route.pattern));
  if (!hasHydrated || token !== null || isGuestOnlyPage) return null;

  const handleClick = () => {
    savePostLoginRedirect();
    router.push('/signin');
  };

  if (placement === 'header') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="text-primary-foreground flex cursor-pointer items-center gap-0.5 rounded-md text-sm font-semibold underline-offset-4 hover:underline"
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
        className="text-primary-foreground hover:bg-primary-foreground/15 flex h-12 w-full cursor-pointer items-center rounded-lg px-1.5 text-left transition-colors lg:h-14"
      >
        <span className="border-primary-foreground/70 flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed">
          <UserRound className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="flex max-w-0 flex-1 items-center overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity] duration-300 lg:max-w-60 lg:opacity-100">
          <span className="flex flex-1 flex-col pl-3">
            <span className="text-sm font-semibold">로그인하기</span>
            <span className="text-primary-foreground/65 text-xs">
              읽은 책을 기록하고 나눠 보세요
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}
