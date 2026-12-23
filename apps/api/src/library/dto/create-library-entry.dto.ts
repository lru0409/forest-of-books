import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { Genre, ReadingStatus } from '@repo/db';

import { BOOK_COLORS } from '../constants/book-colors.constant';
import { RATING_VALUES } from '../constants/rating.constant';

export class CreateLibraryEntryBookDto {
  @IsString()
  title!: string;

  @IsString()
  author!: string;

  // 생략하면 서버가 ISBN으로 장르를 추정한다 (실패 시 OTHER)
  @IsOptional()
  @IsEnum(Genre)
  genre?: Genre;

  @IsOptional()
  @IsString()
  publisher?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsString()
  isbn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  // 화면에서 링크로 열리므로 http(s) 주소만 받는다
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2000)
  sourceUrl?: string;

  // 출간일. 시각 없이 날짜만 받는다 (YYYY-MM-DD)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsISO8601({ strict: true })
  publishedAt?: string;
}

export class CreateLibraryEntryNoteDto {
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;

  @IsIn(BOOK_COLORS)
  color!: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsIn(RATING_VALUES)
  rating?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  noteTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50000)
  note?: string;
}

// book(새 책 정보)과 bookId(이미 등록된 책) 중 하나만 보낸다.
export class CreateLibraryEntryDto {
  @ValidateIf((dto: CreateLibraryEntryDto) => dto.bookId === undefined)
  @ValidateNested()
  @Type(() => CreateLibraryEntryBookDto)
  book?: CreateLibraryEntryBookDto;

  @ValidateIf((dto: CreateLibraryEntryDto) => dto.book === undefined)
  @IsString()
  @IsNotEmpty()
  bookId?: string;

  @ValidateNested()
  @Type(() => CreateLibraryEntryNoteDto)
  note!: CreateLibraryEntryNoteDto;
}
