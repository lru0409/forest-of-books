import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { BadgesModule } from 'src/badges/badges.module';
import { PostsModule } from 'src/community/posts/posts.module';

import { BookmarkController, BookmarkListController } from './bookmarks.controller';
import { BookmarksService } from './bookmarks.service';

@Module({
  imports: [AuthModule, BadgesModule, PostsModule],
  controllers: [BookmarkController, BookmarkListController],
  providers: [BookmarksService],
})
export class BookmarksModule {}
