import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { User } from '@repo/db';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CursorPaginationQueryDto } from 'src/common/pagination/cursor-pagination-query.dto';

import { BookmarkListResponseDto } from './dto';
import { BookmarksService } from './bookmarks.service';

@Controller('posts/:entryId/bookmark')
export class BookmarkController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Put()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  add(@Param('entryId') entryId: string, @Req() req: Request): Promise<void> {
    return this.bookmarksService.add(entryId, (req.user as User).id);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  remove(@Param('entryId') entryId: string, @Req() req: Request): Promise<void> {
    return this.bookmarksService.remove(entryId, (req.user as User).id);
  }
}

@Controller('bookmarks')
export class BookmarkListController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findMine(
    @Query() query: CursorPaginationQueryDto,
    @Req() req: Request,
  ): Promise<BookmarkListResponseDto> {
    return this.bookmarksService.findMine((req.user as User).id, query.cursor, query.limit);
  }
}
