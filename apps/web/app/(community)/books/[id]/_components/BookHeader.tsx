import { type ReactNode } from 'react';
import { ExternalLink, Star } from 'lucide-react';

import { BookCover, BookMeta, GenreBadge } from '@/components/common';
import { Skeleton } from '@/components/ui/skeleton';
import { type BookDetail, formatCount, formatRatingLabel } from '@/lib';

// 카카오 책 검색 contents는 약 250자에서 문장 중간에 잘림
const TRUNCATED_DESCRIPTION_LENGTH = 250;

export function BookHeader({ book }: { book: BookDetail }) {
  const description = book.description?.trim();
  const isTruncated = (book.description?.length ?? 0) >= TRUNCATED_DESCRIPTION_LENGTH;

  return (
    <header className="border-primary/15 grid grid-cols-[auto_1fr] gap-x-5 gap-y-6 border-b pb-8 sm:gap-x-8">
      <BookCover
        coverUrl={book.coverUrl}
        title={book.title}
        size="lg"
        className="h-36 w-24 sm:row-span-2 sm:h-54 sm:w-36"
      />

      <div className="flex min-w-0 flex-col items-start justify-end gap-2 sm:justify-start sm:pt-1">
        <GenreBadge genre={book.genre} />
        <h1 className="text-primary font-serif text-2xl leading-tight font-bold tracking-tight break-keep sm:text-[34px]">
          {book.title}
        </h1>
        <BookMeta
          author={book.author}
          publisher={book.publisher}
          publishedAt={book.publishedAt}
          className="line-clamp-none text-sm sm:text-base"
        />
      </div>

      <dl className="divide-primary/15 col-span-2 flex divide-x sm:col-span-1 sm:col-start-2 sm:self-end">
        <BookStat
          label="평균 별점"
          value={
            book.averageRating !== null ? (
              <span className="flex items-center gap-1">
                <Star className="size-5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {formatRatingLabel(book.averageRating)}
              </span>
            ) : (
              '-'
            )
          }
        />
        <BookStat label="읽는 중" value={formatCount(book.readingCount, { compact: true })} />
        <BookStat label="다 읽음" value={formatCount(book.completedCount, { compact: true })} />
      </dl>

      {(description || book.sourceUrl) && (
        <div className="col-span-2 flex flex-col items-start gap-2">
          {description && (
            <section aria-label="책 소개">
              <h2 className="text-primary mb-2 text-sm font-semibold">책 소개</h2>
              <p className="text-secondary text-sm leading-relaxed break-keep whitespace-pre-line">
                {description}
                {isTruncated && '…'}
              </p>
            </section>
          )}
          {book.sourceUrl && (
            <a
              href={book.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-primary inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline"
            >
              다음 책에서 더보기
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </header>
  );
}

function BookStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col-reverse items-center gap-1 px-5 first:pl-0 last:pr-0">
      <dt className="text-secondary text-xs">{label}</dt>
      <dd className="text-primary font-serif text-2xl leading-none font-bold tabular-nums">
        {value}
      </dd>
    </div>
  );
}

export function BookHeaderSkeleton() {
  return (
    <div
      role="status"
      aria-label="책을 불러오는 중"
      className="animate-shimmer border-primary/15 grid grid-cols-[auto_1fr] gap-x-5 gap-y-6 border-b pb-8 [--shimmer-color:var(--background)] sm:gap-x-8"
    >
      <Skeleton className="h-36 w-24 rounded-sm sm:row-span-2 sm:h-54 sm:w-36" />

      <div className="flex min-w-0 flex-col items-start justify-end gap-2 sm:justify-start sm:pt-1">
        <Skeleton className="h-7.5 w-16 rounded-full" />
        <Skeleton className="h-7.5 w-4/5 sm:h-10.5" />
        <Skeleton className="h-5 w-3/5 sm:h-6" />
      </div>

      <div className="col-span-2 flex gap-10 sm:col-span-1 sm:col-start-2 sm:self-end">
        <Skeleton className="h-11 w-14" />
        <Skeleton className="h-11 w-9" />
        <Skeleton className="h-11 w-9" />
      </div>

      <div className="col-span-2 flex flex-col gap-2.5">
        <Skeleton className="mb-1 h-4 w-14" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
