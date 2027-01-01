'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

import { BookCover, BookMeta, SearchInput, StatusNotice } from '@/components/common';
import { Button } from '@/components/ui';
import { Modal } from '@/components/layout';
import { useDialog } from '@/context/dialog';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { type NewBookInput, type SearchBook, useDebounce } from '@/lib';
import { SearchResults } from './SearchResults';

interface SearchTabProps {
  onAdd: (book: NewBookInput) => Promise<'success' | 'conflict' | 'error'>;
  onGoToManual: () => void;
}

export function SearchTab({ onAdd, onGoToManual }: SearchTabProps) {
  const { openDialog, closeDialog } = useDialog();
  const { showActionFailed } = useCommonDialog();
  const [query, setQuery] = useState('');
  const searchQuery = useDebounce(query).trim();

  const handleConfirmAdd = async (book: SearchBook) => {
    const { title, author, publisher, isbn, coverUrl, description, sourceUrl, publishedAt } = book;
    const result = await onAdd(
      isbn
        ? { isbn }
        : {
            unsharedBook: {
              title,
              author,
              publisher,
              coverUrl,
              description,
              sourceUrl,
              publishedAt,
            },
          },
    );
    if (result === 'success') {
      closeDialog();
      return;
    }

    if (result === 'conflict') {
      openDialog(
        <Modal
          title="이미 서재에 등록된 책이에요."
          buttons={[
            <Button key="close" onClick={closeDialog}>
              확인
            </Button>,
          ]}
          showCloseButton={false}
        />,
      );
      return;
    }

    showActionFailed('등록');
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <SearchInput
        autoFocus
        value={query}
        onChange={setQuery}
        placeholder="제목 또는 저자로 검색하세요."
      />
      <div className="flex flex-1 flex-col">
        {searchQuery === '' ? (
          <StatusNotice
            className="flex-1"
            icon={<Search className="text-primary size-10" strokeWidth={2.5} aria-hidden="true" />}
            title="등록하고 싶은 책을 검색하세요."
          />
        ) : (
          <SearchResults
            query={searchQuery}
            onSelect={(book) =>
              openDialog(<AddConfirmModal book={book} onConfirm={() => handleConfirmAdd(book)} />)
            }
            onGoToManual={onGoToManual}
          />
        )}
      </div>
    </div>
  );
}

interface AddConfirmModalProps {
  book: SearchBook;
  onConfirm: () => Promise<void>;
}

function AddConfirmModal({ book, onConfirm }: AddConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmClick = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title="이 책을 서재에 등록할까요?"
      content={
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <BookCover coverUrl={book.coverUrl ?? null} title={book.title} size="lg" />
          <div className="flex w-full flex-col gap-1">
            <span className="line-clamp-2 font-semibold">{book.title}</span>
            <BookMeta
              author={book.author}
              publisher={book.publisher}
              publishedAt={book.publishedAt}
              className="line-clamp-2 text-sm"
            />
          </div>
        </div>
      }
      buttons={[
        <Button key="confirm" isLoading={isSubmitting} onClick={handleConfirmClick}>
          등록
        </Button>,
      ]}
      showCloseButton={!isSubmitting}
      preventClose={isSubmitting}
    />
  );
}
