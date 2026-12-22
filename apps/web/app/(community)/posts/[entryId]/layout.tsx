import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import type { PostDetail } from '@/lib/types/feed';
import {
  TITLE_TEMPLATE,
  buildOpenGraph,
  buildPageMetadata,
  fetchPublicData,
  truncateDescription,
} from '@/lib/metadata';

interface PostLayoutProps {
  params: Promise<{ entryId: string }>;
}

export async function generateMetadata({ params }: PostLayoutProps): Promise<Metadata> {
  const { entryId } = await params;
  const post = await fetchPublicData<PostDetail>(`/posts/${encodeURIComponent(entryId)}`, {
    noStore: true,
  });
  if (!post) return buildPageMetadata('노트');

  const title = `${post.user.nickname}님의 「${post.book.title}」 노트`;
  const description =
    truncateDescription(post.noteTitle) ??
    truncateDescription(post.notePreview) ??
    `${post.user.nickname}님이 「${post.book.title}」(${post.book.author} 지음)에 남긴 노트`;

  return {
    title: { default: title, template: TITLE_TEMPLATE },
    description,
    openGraph: buildOpenGraph({ title, description, image: post.book.coverUrl, type: 'article' }),
  };
}

export default function PostLayout({ children }: { children: ReactNode }) {
  return children;
}
