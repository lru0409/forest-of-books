import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';

import { BadgesController } from './badges.controller';
import { BadgesService } from './badges.service';

@Module({
  imports: [AuthModule],
  controllers: [BadgesController],
  providers: [BadgesService],
  exports: [BadgesService],
})
export class BadgesModule {}
