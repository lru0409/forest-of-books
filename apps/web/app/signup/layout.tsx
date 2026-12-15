import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('회원가입');

export default function SignupLayout({ children }: { children: ReactNode }) {
  return children;
}
