'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { Container } from '@/components/layout';
import { Button, Input } from '@/components/ui';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import {
  LAST_LOGIN_PROVIDER_KEY,
  type LoginProvider,
  isValidEmail,
  TOO_MANY_REQUESTS_MESSAGE,
  useLocalStorage,
} from '@/lib';
import AuthService from '@/services/auth';
import { useAuthStore } from '@/store/authStore';
import { RecentLoginBadge } from './_components/RecentLoginBadge';
import { SignupLink } from './_components/SignupLink';

const SOCIAL_LOGINS: { provider: LoginProvider; path: string; label: string }[] = [
  { provider: 'NAVER', path: 'naver', label: '네이버로 로그인' },
  { provider: 'KAKAO', path: 'kakao', label: '카카오로 로그인' },
  { provider: 'GOOGLE', path: 'google', label: '구글로 로그인' },
];

export default function SignIn() {
  const setToken = useAuthStore((state) => state.setToken);
  const { showActionFailed } = useCommonDialog();
  const [lastLoginProvider] = useLocalStorage<LoginProvider | null>(LAST_LOGIN_PROVIDER_KEY, null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setLoginError(null);

    if (!isValidEmail(email)) {
      setEmailError('올바른 이메일 형식을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    const result = await AuthService.login(email, password);
    setIsSubmitting(false);

    if (result.isSuccess) {
      // 이동은 AuthGuard 가 담당 (토큰이 설정되면 게스트 전용 라우트에서 복귀 경로로 replace)
      setToken(result.data.token);
      return;
    }
    if (result.statusCode === 401) {
      setLoginError('이메일 또는 비밀번호가 올바르지 않습니다.');
      return;
    }
    if (result.statusCode === 429) {
      setLoginError(TOO_MANY_REQUESTS_MESSAGE);
      return;
    }
    // unknown error
    showActionFailed();
  };

  return (
    <Container className="flex w-full justify-center">
      <div className="relative flex min-h-170 w-125 flex-col justify-center">
        {/* 브랜드 */}
        <h1 className="mb-14 text-center font-serif text-5xl font-bold">책의 숲</h1>

        {/* 로그인 폼 */}
        <form onSubmit={handleLogin}>
          <Input
            type="text"
            placeholder="이메일을 입력하세요."
            className="mb-3"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(null);
              setLoginError(null);
            }}
            state={emailError || loginError ? 'error' : 'default'}
            message={emailError ?? undefined}
          />
          <Input
            type="password"
            placeholder="비밀번호를 입력하세요."
            className="mb-7"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setLoginError(null);
            }}
            state={loginError ? 'error' : 'default'}
            message={loginError ?? undefined}
          />
          <div className="relative mb-6">
            <Button
              type="submit"
              className="w-full text-xl"
              isLoading={isSubmitting}
              disabled={!email || !password}
            >
              로그인
            </Button>
            {lastLoginProvider === 'EMAIL' && <RecentLoginBadge className="-top-2 -right-3" />}
          </div>
        </form>

        <div className="mx-auto mb-20 flex gap-4 text-lg">
          <Link href="/forgot-password" className="hover:underline">
            비밀번호 찾기
          </Link>
          |
          <SignupLink />
        </div>

        {/* 소셜 로그인 구분선 */}
        <div className="relative mb-8 flex items-center">
          <div className="bg-border h-px flex-1" />
          <span className="bg-background absolute left-1/2 -translate-x-1/2 px-2.5 text-lg whitespace-nowrap">
            소셜 계정으로 로그인
          </span>
        </div>

        {/* 소셜 로그인 버튼 */}
        <div className="flex justify-center gap-4.5">
          {SOCIAL_LOGINS.map(({ provider, path, label }) => {
            const isRecent = lastLoginProvider === provider;
            return (
              <a
                key={provider}
                href={`${process.env.NEXT_PUBLIC_API_URL}/auth/${path}`}
                className="relative"
              >
                <Image
                  src={`/images/social-login/${path}.png`}
                  alt={label}
                  width={52}
                  height={52}
                />
                {isRecent && (
                  <RecentLoginBadge className="top-full left-1/2 mt-2 -translate-x-1/2" />
                )}
              </a>
            );
          })}
        </div>

        <Link
          href="/privacy"
          className="text-secondary absolute bottom-6 left-1/2 -translate-x-1/2 text-sm font-semibold underline underline-offset-4 lg:hidden"
        >
          개인정보 처리방침
        </Link>
      </div>
    </Container>
  );
}
