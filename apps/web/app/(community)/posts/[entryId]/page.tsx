'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FileXCorner, NotebookPen, TriangleAlert } from 'lucide-react';

import {
  Avatar,
  BookCover,
  FollowButton,
  NoteActions,
  RatingStars,
  Spinner,
  StatusNotice,
} from '@/components/common';
import { Button } from '@/components/ui';
import { type BookSummary, GENRE_LABELS, type PostDetail, formatRelativeTime } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import { usePost } from './_hooks/usePost';

export default function PostDetailPage() {
  const { entryId } = useParams<{ entryId: string }>();
  const state = usePost(entryId);

  if (state.status === 'loading') {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="text-primary size-10" />
      </div>
    );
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

// 피드 카드와 달리 카드 테두리 없이 종이 위에 펼친다. 한줄평 → 작성자 → 책 → 본문 순서로 읽힌다
function PostDetailContent({ post }: { post: PostDetail }) {
  const { user, book, rating, comment, note, createdAt } = post;

  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col pt-3 sm:pt-5">
      <h1 className="sr-only">
        {user.nickname}님의 {book.title} 노트
      </h1>

      <div className="flex flex-1 flex-col gap-6 pb-8 font-serif sm:pb-10">
        {comment && (
          <p className="text-primary text-[28px] leading-[1.3] font-bold tracking-tight break-keep sm:text-4xl">
            {comment}
          </p>
        )}
        <PostByline user={user} createdAt={createdAt} />
        <PostBook book={book} rating={rating} />
        {note ? (
          <p className="text-primary/90 max-w-[34em] text-[17px] leading-[1.9] whitespace-pre-wrap">
            {note}
          </p>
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

function PostByline({ user, createdAt }: Pick<PostDetail, 'user' | 'createdAt'>) {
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
        <time
          dateTime={createdAt}
          suppressHydrationWarning
          className="text-secondary shrink-0 text-xs"
        >
          {formatRelativeTime(createdAt)}
        </time>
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

function PostBook({ book, rating }: { book: BookSummary; rating: number | null }) {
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
          <p className="text-secondary font-sans text-sm">
            {book.author} / {GENRE_LABELS[book.genre]}
          </p>
          {rating !== null && (
            <div className="mt-1.5">
              <RatingStars value={rating} size="sm" />
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
