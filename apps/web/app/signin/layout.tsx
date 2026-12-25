import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('로그인');

export default function SigninLayout({ children }: { children: ReactNode }) {
  return children;
}
