import type { Genre } from './book';

export type ReadingStatus = 'NOT_STARTED' | 'READING' | 'COMPLETED' | 'ON_HOLD';

export interface LibraryEntryListItem {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  coverUrl: string | null;
  status: ReadingStatus;
  color: string;
  isPublic: boolean;
}

export interface LibraryEntryDetailItem extends LibraryEntryListItem {
  publisher: string | null;
  publishedAt: string | null; // YYYY-MM-DD
  startedAt: string | null; // YYYY-MM-DD
  finishedAt: string | null; // YYYY-MM-DD
  rating: number | null;
  noteTitle: string | null;
  note: string | null;
  recordCreatedAt: string | null; // 별점·제목·노트가 처음 기록된 시각
  recordUpdatedAt: string | null; // 별점·제목·노트가 마지막으로 바뀐 시각
  createdAt: string;
  updatedAt: string;
}

export type LibraryEntryNotePatch = Partial<
  Pick<LibraryEntryListItem, 'status' | 'color' | 'isPublic'> &
    Pick<
      LibraryEntryDetailItem,
      'rating' | 'noteTitle' | 'note' | 'startedAt' | 'finishedAt' | 'createdAt' | 'updatedAt'
    >
>;
