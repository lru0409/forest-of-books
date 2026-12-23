'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FileXCorner, NotebookPen, TriangleAlert } from 'lucide-react';

import {
  Avatar,
  BookCover,
  BookMeta,
  FollowButton,
  NoteActions,
  NoteActionsSkeleton,
  RatingStars,
  StatusNotice,
} from '@/components/common';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { type BookSummary, type PostDetail, formatRelativeTime } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import { usePost } from './_hooks/usePost';

export default function PostDetailPage() {
  const { entryId } = useParams<{ entryId: string }>();
  const state = usePost(entryId);

  if (state.status === 'loading') {
    return <PostDetailSkeleton />;
  }

  if (state.status === 'notFound') {
    return (
      <StatusNotice
        className="flex-1"
        icon={<FileXCorner className="text-primary size-14" strokeWidth={1.4} aria-hidden="true" />}
        title="노트를 찾을 수 없어요"
        description="비공개로 전환되었거나 삭제된 노트예요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">피드로 돌아가기</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === 'error') {
    return (
      <StatusNotice
        className="flex-1"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="노트를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">피드로 돌아가기</Link>
          </Button>
        }
      />
    );
  }

  return <PostDetailContent post={state.post} />;
}

// 별점·제목 → 작성자 → 책 → 본문 순서로 읽힌다
function PostDetailContent({ post }: { post: PostDetail }) {
  const { user, book, rating, noteTitle, note, sharedAt } = post;

  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col pt-3 sm:pt-5">
      <h1 className="sr-only">
        {user.nickname}님의 {book.title} 노트
      </h1>

      <div className="flex flex-1 flex-col gap-6 pb-8 font-serif sm:pb-10">
        {(rating !== null || noteTitle) && (
          <div className="flex flex-col gap-3">
            {rating !== null && <RatingStars value={rating} size="md" />}
            {noteTitle && (
              <p className="text-primary text-[28px] leading-[1.3] font-bold tracking-tight break-keep sm:text-4xl">
                {noteTitle}
              </p>
            )}
          </div>
        )}
        <PostByline user={user} sharedAt={sharedAt} />
        <PostBook book={book} />
        {note ? (
          <div className="note-content" dangerouslySetInnerHTML={{ __html: note }} />
        ) : (
          <StatusNotice
            className="flex-1 py-6 font-serif break-keep"
            icon={
              <NotebookPen className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
            }
            title="작성된 노트가 없어요"
            description={`${user.nickname}님이 이 책에 대한 노트를 아직 쓰지 않았어요.`}
          />
        )}
      </div>
      <NoteActions
        item={post}
        className="bg-background border-primary/15 py-3 md:sticky md:-bottom-10 md:pb-4"
      />
    </article>
  );
}

function PostByline({ user, sharedAt }: Pick<PostDetail, 'user' | 'sharedAt'>) {
  const isOwn = useAuthStore((state) => state.user?.id) === user.id;

  return (
    <div className="flex items-center gap-3 font-sans">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Link
          href={`/profile/${user.id}`}
          className="group/author focus-visible:ring-ring/50 flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-3"
        >
          <Avatar
            profileImageUrl={user.profileImage}
            nickname={user.nickname}
            className="border-primary/10 size-9 border shadow-none"
          />
          <span className="text-primary truncate text-base font-bold group-hover/author:underline">
            {user.nickname}
          </span>
        </Link>
        {sharedAt && (
          <time
            dateTime={sharedAt}
            suppressHydrationWarning
            className="text-secondary shrink-0 text-xs"
          >
            {formatRelativeTime(sharedAt)}
          </time>
        )}
      </div>
      {!isOwn && (
        <FollowButton
          userId={user.id}
          nickname={user.nickname}
          initialIsFollowing={user.isFollowing}
        />
      )}
    </div>
  );
}

function PostBook({ book }: { book: BookSummary }) {
  return (
    <div className="border-primary/15 border-y py-6">
      <Link
        href={`/books/${book.id}`}
        className="group/book focus-visible:ring-ring/50 flex items-end gap-5 rounded-md outline-none focus-visible:ring-3"
      >
        <BookCover coverUrl={book.coverUrl} title={book.title} size="lg" className="shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-primary font-serif text-xl font-bold break-keep group-hover/book:underline">
            {book.title}
          </p>
          <BookMeta author={book.author} publisher={book.publisher} className="font-sans text-sm" />
        </div>
      </Link>
    </div>
  );
}

function PostDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="노트를 불러오는 중"
      className="animate-shimmer mx-auto flex w-full max-w-2xl flex-1 flex-col pt-3 [--shimmer-color:var(--background)] sm:pt-5"
    >
      <div aria-hidden="true" className="flex flex-1 flex-col gap-6 pb-8 sm:pb-10">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-9 w-4/5 sm:h-12" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="ml-auto h-7 w-15" />
        </div>
        <div className="border-primary/15 flex items-end gap-5 border-y py-6">
          <Skeleton className="h-30 w-20 shrink-0 rounded-sm" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      </div>
      <NoteActionsSkeleton className="border-primary/15 py-3 md:pb-4" />
    </div>
  );
}
