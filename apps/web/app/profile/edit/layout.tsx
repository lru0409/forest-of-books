import type { ReactNode } from 'react';

import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata('프로필 수정');

export default function EditProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
