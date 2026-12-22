import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UploadModule } from './upload/upload.module';
import { BooksModule } from './books/books.module';
import { LibraryModule } from './library/library.module';
import { UsersModule } from './users/users.module';
import { FollowModule } from './follow/follow.module';
import { CommunityModule } from './community/community.module';
import { BadgesModule } from './badges/badges.module';
import { HealthModule } from './health/health.module';
import { RATE_LIMITS } from './common/rate-limit';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([RATE_LIMITS.default]),
    PrismaModule,
    AuthModule,
    UploadModule,
    BooksModule,
    LibraryModule,
    UsersModule,
    FollowModule,
    CommunityModule,
    BadgesModule,
    HealthModule,
  ],
  // 모든 엔드포인트에 기본 요청 제한 적용 (엔드포인트별 값은 @Throttle 로 덮어씀)
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
