import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('독서 노트');

export default function NotesLayout({ children }: { children: ReactNode }) {
  return children;
}
