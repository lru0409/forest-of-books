import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';

import { PostItemsService } from './post-items.service';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [AuthModule],
  controllers: [PostsController],
  providers: [PostsService, PostItemsService],
  exports: [PostItemsService],
})
export class PostsModule {}
