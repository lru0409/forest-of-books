export class SearchBookItemDto {
  id!: string;
  title!: string;
  author!: string;
  // 아래 값은 카카오 응답이 빈 문자열이면 생략한다
  publisher?: string;
  isbn?: string; // 유효한 ISBN이 없는 책(잡지, 일부 전자책·세트 등)이면 생략한다
  coverUrl?: string;
  description?: string;
  sourceUrl?: string;
  publishedAt?: string; // YYYY-MM-DD
}

export class SearchBooksResponseDto {
  total!: number;
  items!: SearchBookItemDto[];
}
