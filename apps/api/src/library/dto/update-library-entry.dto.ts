import { PartialType } from '@nestjs/mapped-types';
import { IsOptional } from 'class-validator';

import { IsYmd } from 'src/common/date/is-ymd.decorator';

import { CreateLibraryEntryNoteDto } from './create-library-entry.dto';

export class UpdateLibraryEntryDto extends PartialType(CreateLibraryEntryNoteDto) {
  // 읽기 시작일·완독일 (YYYY-MM-DD)
  @IsOptional()
  @IsYmd()
  startedAt?: string | null;

  @IsOptional()
  @IsYmd()
  finishedAt?: string | null;
}
