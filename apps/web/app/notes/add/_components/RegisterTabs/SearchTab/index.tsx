'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

import { BookColorPicker, SearchInput, StatusNotice } from '@/components/common';
import { Button } from '@/components/ui';
import { Modal } from '@/components/layout';
import { useDialog } from '@/context/dialog';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { type NewBookInput, type SearchBook, useDebounce } from '@/lib';
import { SearchResults } from './SearchResults';

interface SearchTabProps {
  onAdd: (book: NewBookInput, color: string) => Promise<'success' | 'conflict' | 'error'>;
  onGoToManual: () => void;
}

export function SearchTab({ onAdd, onGoToManual }: SearchTabProps) {
  const { openDialog, closeDialog } = useDialog();
  const { showActionFailed } = useCommonDialog();
  const [query, setQuery] = useState('');
  const searchQuery = useDebounce(query).trim();

  const handleConfirmAdd = async (book: SearchBook, color: string) => {
    const { title, author, publisher, isbn, coverUrl, description, sourceUrl, publishedAt } = book;
    const result = await onAdd(
      { title, author, publisher, isbn, coverUrl, description, sourceUrl, publishedAt },
      color,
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
              openDialog(<ColorSelectModal onConfirm={(color) => handleConfirmAdd(book, color)} />)
            }
            onGoToManual={onGoToManual}
          />
        )}
      </div>
    </div>
  );
}

function ColorSelectModal({ onConfirm }: { onConfirm: (color: string) => Promise<void> }) {
  const [color, setColor] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmClick = async () => {
    if (color === null || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onConfirm(color);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title="색상을 선택해주세요"
      content={<BookColorPicker value={color} onChange={setColor} disabled={isSubmitting} />}
      buttons={[
        <Button
          key="confirm"
          disabled={color === null || isSubmitting}
          isLoading={isSubmitting}
          onClick={handleConfirmClick}
        >
          등록
        </Button>,
      ]}
      showCloseButton={!isSubmitting}
      preventClose={isSubmitting}
    />
  );
}
