import { usePathname } from 'next/navigation';

import { matchRoute } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { NAV_ITEMS } from './constants';

export function isNavItemActive(currentPathname: string, navHref: string, myUserId?: string) {
  const isMyProfilePage =
    currentPathname === '/profile' ||
    currentPathname === '/profile/edit' ||
    (!!myUserId && currentPathname === `/profile/${myUserId}`);

  if (navHref === '/profile') return isMyProfilePage;

  if (navHref === '/') {
    const isOtherUserProfilePage = matchRoute(currentPathname, '/profile/*') && !isMyProfilePage;
    return (
      ['/', '/books/*', '/posts/*', '/rankings/*'].some((pattern) =>
        matchRoute(currentPathname, pattern),
      ) || isOtherUserProfilePage
    );
  }

  return currentPathname.startsWith(navHref);
}

export function useNavItems() {
  const pathname = usePathname();
  const isLoggedIn = useAuthStore((state) => state.token !== null);
  const userId = useAuthStore((state) => state.user?.id);

  return NAV_ITEMS.filter((item) => !item.loggedInOnly || isLoggedIn).map((item) => ({
    ...item,
    isActive: isNavItemActive(pathname, item.href, userId),
  }));
}
