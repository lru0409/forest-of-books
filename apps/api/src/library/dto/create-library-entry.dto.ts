import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { Genre, ReadingStatus } from '@repo/db';
import { IsValidIsbn } from 'src/books/lib/isbn';
import { IsYmd } from 'src/common/date/is-ymd.decorator';

import { RATING_VALUES } from '../constants/rating.constant';

export class CreateLibraryEntryUnsharedBookDto {
  @IsString()
  title!: string;

  @IsString()
  author!: string;

  // 생략하면 OTHER로 저장한다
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
  @MaxLength(2000)
  description?: string;

  // 화면에서 링크로 열리므로 http(s) 주소만 받는다
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2000)
  sourceUrl?: string;

  // 출간일. 시각 없이 날짜만 받는다 (YYYY-MM-DD)
  @IsOptional()
  @IsYmd()
  publishedAt?: string;
}

export class CreateLibraryEntryNoteDto {
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;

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

// isbn, bookId, unsharedBook 중 하나만 보낸다
export class CreateLibraryEntryDto {
  // 검색한 책. 책 정보는 서버가 isbn으로 조회하고 같은 isbn끼리 공유한다
  @IsOptional()
  @IsValidIsbn()
  isbn?: string;

  // 이미 등록된 책
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  bookId?: string;

  // 직접 입력한 책, 또는 검색했지만 유효한 ISBN이 없는 책(잡지, 일부 전자책 등)
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateLibraryEntryUnsharedBookDto)
  unsharedBook?: CreateLibraryEntryUnsharedBookDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateLibraryEntryNoteDto)
  note?: CreateLibraryEntryNoteDto;
}
