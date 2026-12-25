import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('회원 탈퇴');

export default function DeleteAccountLayout({ children }: { children: ReactNode }) {
  return children;
}
