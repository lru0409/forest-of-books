import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

import { KAKAO_BOOK_SEARCH_MAX_PAGE, KAKAO_BOOK_SEARCH_MAX_SIZE } from '../lib/constants';

export class SearchBooksDto {
  @IsString()
  query!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(KAKAO_BOOK_SEARCH_MAX_PAGE)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(KAKAO_BOOK_SEARCH_MAX_SIZE)
  limit?: number;
}
