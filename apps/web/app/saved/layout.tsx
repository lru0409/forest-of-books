import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('저장함');

export default function SavedLayout({ children }: { children: ReactNode }) {
  return children;
}
