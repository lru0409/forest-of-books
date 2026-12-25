import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('추천 유저');

export default function RecommendedUsersLayout({ children }: { children: ReactNode }) {
  return children;
}
