import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('비밀번호 재설정');

export default function ForgotPasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
