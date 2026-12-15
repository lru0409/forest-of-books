import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('책 등록하기');

export default function AddNoteLayout({ children }: { children: ReactNode }) {
  return children;
}
