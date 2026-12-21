'use client';

import { useState } from 'react';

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
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);

  const toggle = (genre: Genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre],
    );
  };

  return (
    <div className="flex flex-1 flex-col justify-between md:justify-start">
      <div>
        <PageHeader title="선호 장르" description="좋아하는 장르를 선택해 주세요." />

        <GenreSelector selected={selectedGenres} onToggle={toggle} />
      </div>

      <Button
        className="mt-8 w-full"
        disabled={isSubmitting}
        isLoading={isSubmitting}
        onClick={() => {
          onComplete(selectedGenres);
        }}
      >
        가입하기
      </Button>
    </div>
  );
};
