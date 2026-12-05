import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';

import { User } from '@repo/db';
import { OptionalAuth } from 'src/auth/decorators/optional-auth.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

import { RankingsService } from './rankings.service';
import { PopularBookResponseDto, RankingListQueryDto, PopularUserResponseDto } from './dto';

@Controller('community')
export class RankingsController {
  constructor(private readonly rankingsService: RankingsService) {}

  @Get('popular-books')
  getPopularBooks(@Query() query: RankingListQueryDto): Promise<PopularBookResponseDto[]> {
    return this.rankingsService.getPopularBooks(query.limit);
  }

  @Get('popular-users')
  @OptionalAuth()
  @UseGuards(JwtAuthGuard)
  getPopularUsers(
    @Query() query: RankingListQueryDto,
    @Req() req: Request,
  ): Promise<PopularUserResponseDto[]> {
    const viewerId = (req.user as User | undefined)?.id;
    return this.rankingsService.getPopularUsers(viewerId, query.limit);
  }
}
