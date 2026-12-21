'use client';

import { useEffect, type ReactNode } from 'react';

import { LAST_LOGIN_PROVIDER_KEY, getLoginProvider, setLocalStorageItem } from '@/lib';
import UsersService from '@/services/users';
import { useAuthStore } from '@/store/authStore';

export function AuthProvider({ children }: { children: ReactNode }) {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearToken = useAuthStore((state) => state.clearToken);

  useEffect(() => {
    if (!token || user) return;

    UsersService.getMe(token).then((result) => {
      if (result.isSuccess) {
        setUser(result.data);
      } else {
        clearToken();
      }
    });
  }, [token, user, setUser, clearToken]);

  // 로그인 화면에 최근 로그인 방식 표시를 위함
  useEffect(() => {
    if (user) setLocalStorageItem(LAST_LOGIN_PROVIDER_KEY, getLoginProvider(user));
  }, [user]);

  return children;
}
