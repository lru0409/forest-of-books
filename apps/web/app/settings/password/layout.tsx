import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('비밀번호 변경');

export default function ChangePasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
