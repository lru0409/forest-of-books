import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { User } from '@repo/db';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

import { BadgesService } from './badges.service';
import { SelectBadgeDto, UserBadgesResponseDto } from './dto';

@Controller('users')
export class BadgesController {
  constructor(private readonly badgesService: BadgesService) {}

  @Patch('me/badge')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  selectBadge(@Req() req: Request, @Body() dto: SelectBadgeDto): Promise<void> {
    const currentUser = req.user as User;
    return this.badgesService.selectBadge(currentUser.id, dto.badgeCode);
  }

  @Get(':userId/badges')
  findByUser(@Param('userId') userId: string): Promise<UserBadgesResponseDto> {
    return this.badgesService.findByUser(userId);
  }
}
