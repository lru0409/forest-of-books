import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { BadgesModule } from 'src/badges/badges.module';

import { PostItemsService } from './post-items.service';
import { BookPostsController, PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [AuthModule, BadgesModule],
  controllers: [PostsController, BookPostsController],
  providers: [PostsService, PostItemsService],
  exports: [PostItemsService],
})
export class PostsModule {}
