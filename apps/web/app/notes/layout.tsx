import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata('내 서재');

export default function NotesLayout({ children }: { children: ReactNode }) {
  return children;
}
