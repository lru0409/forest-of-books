import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { Throttle } from '@nestjs/throttler';
import { User } from '@repo/db';
import { OptionalAuth } from 'src/auth/decorators/optional-auth.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RATE_LIMITS } from 'src/common/rate-limit';

import {
  ChangePasswordDto,
  DeleteAccountDto,
  MeResponseDto,
  UpdateUserProfileDto,
  UserProfileResponseDto,
} from './dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: Request): Promise<MeResponseDto> {
    return this.usersService.getMe(req.user as User);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateMe(@Req() req: Request, @Body() dto: UpdateUserProfileDto): Promise<MeResponseDto> {
    const currentUser = req.user as User;
    return this.usersService.updateMyProfile(currentUser.id, dto);
  }

  @Patch('me/password')
  @Throttle({ default: RATE_LIMITS.changePassword })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  changePassword(@Req() req: Request, @Body() dto: ChangePasswordDto): Promise<void> {
    return this.usersService.changePassword(req.user as User, dto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  deleteMe(@Req() req: Request, @Body() dto: DeleteAccountDto): Promise<void> {
    return this.usersService.deleteMe(req.user as User, dto);
  }

  @Get(':id')
  @OptionalAuth()
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @Req() req: Request): Promise<UserProfileResponseDto> {
    const viewerId = (req.user as User | undefined)?.id;
    return this.usersService.findProfileById(id, viewerId);
  }
}
