import { LibraryEntryListItemResponseDto } from './library-entry-list-item-response.dto';

export class LibraryEntryDetailResponseDto extends LibraryEntryListItemResponseDto {
  publisher!: string | null;
  publishedAt!: string | null; // YYYY-MM-DD
  startedAt!: string | null; // YYYY-MM-DD
  finishedAt!: string | null; // YYYY-MM-DD
  rating!: number | null;
  noteTitle!: string | null;
  note!: string | null;
  createdAt!: Date;
  updatedAt!: Date;
}
