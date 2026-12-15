import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('인기 책');

export default function PopularBooksLayout({ children }: { children: ReactNode }) {
  return children;
}
