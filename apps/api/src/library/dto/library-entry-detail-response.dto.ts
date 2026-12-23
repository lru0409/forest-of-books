import { LibraryEntryListItemResponseDto } from './library-entry-list-item-response.dto';

export class LibraryEntryDetailResponseDto extends LibraryEntryListItemResponseDto {
  publisher!: string | null;
  publishedAt!: string | null; // YYYY-MM-DD
  startedAt!: string | null; // YYYY-MM-DD
  finishedAt!: string | null; // YYYY-MM-DD
  rating!: number | null;
  noteTitle!: string | null;
  note!: string | null;
  recordCreatedAt!: Date | null; // 별점·제목·노트가 처음 기록된 시각
  recordUpdatedAt!: Date | null; // 별점·제목·노트가 마지막으로 바뀐 시각
  createdAt!: Date;
  updatedAt!: Date;
}
