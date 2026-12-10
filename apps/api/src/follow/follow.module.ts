import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { BadgesModule } from 'src/badges/badges.module';

import { FollowController, FollowListController } from './follow.controller';
import { FollowService } from './follow.service';

@Module({
  imports: [AuthModule, BadgesModule],
  controllers: [FollowController, FollowListController],
  providers: [FollowService],
  exports: [FollowService],
})
export class FollowModule {}
