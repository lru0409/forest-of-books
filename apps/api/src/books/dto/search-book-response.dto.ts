export class SearchBookItemDto {
  id!: string;
  title!: string;
  author!: string;
  // 아래 값은 카카오 응답이 빈 문자열이면 생략한다
  publisher?: string;
  isbn?: string;
  coverUrl?: string;
  description?: string;
  sourceUrl?: string;
  publishedAt?: string; // YYYY-MM-DD
}

export class SearchBooksResponseDto {
  total!: number;
  items!: SearchBookItemDto[];
}
