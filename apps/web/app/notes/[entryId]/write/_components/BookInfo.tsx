import { type LibraryEntryDetailItem } from '@/lib';
import { BookCover, BookMeta, GenreBadge } from '@/components/common';

interface BookInfoProps {
  entry: LibraryEntryDetailItem;
}

export function BookInfo({ entry }: BookInfoProps) {
  const { title, author, publisher, publishedAt, genre, coverUrl, color } = entry;

  return (
    <section
      aria-label="책 정보"
      className="border-primary/15 flex items-center gap-5 border-b pb-8"
    >
      <BookCover coverUrl={coverUrl} title={title} color={color} size="lg" className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <GenreBadge genre={genre} />
        <h2 className="text-primary font-heading mt-2.5 line-clamp-2 text-xl font-semibold break-keep">
          {title}
        </h2>
        <BookMeta
          author={author}
          publisher={publisher}
          publishedAt={publishedAt}
          className="mt-1 text-sm"
        />
      </div>
    </section>
  );
}
