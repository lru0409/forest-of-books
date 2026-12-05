import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { PostsModule } from 'src/community/posts/posts.module';

import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';

@Module({
  imports: [AuthModule, PostsModule],
  controllers: [FeedController],
  providers: [FeedService],
})
export class FeedModule {}
