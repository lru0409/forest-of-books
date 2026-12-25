import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('노트 작성');

export default function WriteNoteLayout({ children }: { children: ReactNode }) {
  return children;
}
