'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui';
import { GenreSelector, PageHeader } from '@/components/common';
import { type Genre } from '@/lib';

export const GenresStep = ({
  onComplete,
  isSubmitting,
}: {
  onComplete: (genres: Genre[]) => void;
  isSubmitting?: boolean;
}) => {
  const router = useRouter();

  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);

  const toggle = (genre: Genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre],
    );
  };

  return (
    <div className="flex flex-1 flex-col justify-between">
      <div>
        <PageHeader title="선호 장르" description="좋아하는 장르를 선택해 주세요." />

        <GenreSelector selected={selectedGenres} onToggle={toggle} />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => router.back()}>
          이전
        </Button>
        <Button
          className="flex-1"
          disabled={isSubmitting}
          isLoading={isSubmitting}
          onClick={() => {
            onComplete(selectedGenres);
          }}
        >
          완료
        </Button>
      </div>
    </div>
  );
};
