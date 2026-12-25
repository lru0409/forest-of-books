export const LOGIN_REQUIRED_ROUTES: { pattern: string; redirectTo: string }[] = [
  { pattern: '/notes/add', redirectTo: '/notes' },
  { pattern: '/notes/*/write', redirectTo: '/notes' },
  { pattern: '/profile/edit', redirectTo: '/profile' },
  { pattern: '/settings', redirectTo: '/' },
  { pattern: '/settings/password', redirectTo: '/' },
  { pattern: '/settings/delete-account', redirectTo: '/' },
];

export const GUEST_ONLY_ROUTES: { pattern: string; redirectTo: string }[] = [
  { pattern: '/signin', redirectTo: '/' },
  { pattern: '/signup', redirectTo: '/' },
  { pattern: '/forgot-password', redirectTo: '/' },
  { pattern: '/auth/callback', redirectTo: '/' },
];

export const AUTH_NOTICE_ROUTES: { pattern: string; description: string }[] = [
  { pattern: '/notes', description: '로그인하고 나만의 서재를 확인해보세요.' },
  { pattern: '/saved', description: '로그인하고 저장한 노트를 모아보세요.' },
  { pattern: '/profile', description: '로그인하고 내 프로필을 확인해보세요.' },
];

// 로그인 화면에 최근 로그인 방식을 표시하기 위해 localStorage에 저장하는 키
export const LAST_LOGIN_PROVIDER_KEY = 'last-login-provider';

// 같은 이메일로 인증 코드를 다시 보내기까지 기다리는 시간
export const EMAIL_CODE_RESEND_COOLDOWN_MS = 60 * 1000;
