import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('프로필');

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
