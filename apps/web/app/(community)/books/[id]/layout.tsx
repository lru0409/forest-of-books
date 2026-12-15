import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import type { BookDetail } from '@/lib/types/feed';
import {
  TITLE_TEMPLATE,
  buildOpenGraph,
  buildPageMetadata,
  fetchPublicData,
  truncateDescription,
} from '@/lib/metadata';

interface BookLayoutProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: BookLayoutProps): Promise<Metadata> {
  const { id } = await params;
  const book = await fetchPublicData<BookDetail>(`/books/${encodeURIComponent(id)}`);
  if (!book) return buildPageMetadata('책 정보');

  const description =
    truncateDescription(book.description) ??
    `${book.author} 지음${book.publisher ? ` · ${book.publisher}` : ''}`;

  return {
    title: { default: book.title, template: TITLE_TEMPLATE },
    description,
    openGraph: buildOpenGraph({ title: book.title, description, image: book.coverUrl }),
  };
}

export default function BookLayout({ children }: { children: ReactNode }) {
  return children;
}
