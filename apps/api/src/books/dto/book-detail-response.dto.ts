import { Genre } from '@repo/db';
import { PostItemResponseDto } from 'src/community/posts/dto';

export class BookDetailResponseDto {
  id!: string;
  title!: string;
  author!: string;
  genre!: Genre;
  publisher!: string | null;
  coverUrl!: string | null;
  description!: string | null;
  sourceUrl!: string | null;
  publishedAt!: string | null; // YYYY-MM-DD
  publicNoteCount!: number; // 공개된 노트 수
  averageRating!: number | null; // 공개된 노트의 별점 평균
  readingCount!: number; // '읽는 중'으로 설정한 서재 항목 수 (비공개 포함)
  completedCount!: number; // '다 읽음'으로 설정한 서재 항목 수 (비공개 포함)
  myLibraryEntryId!: string | null; // 조회자 서재의 이 책 항목 id (공개 여부 무관)
  myPost!: PostItemResponseDto | null; // 조회자 서재의 이 책 항목이 공개인 경우 그 데이터
}
