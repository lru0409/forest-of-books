import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('인기 책');

export default function PopularBooksLayout({ children }: { children: ReactNode }) {
  return children;
}
