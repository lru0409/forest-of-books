import { Module } from '@nestjs/common';

import { BookmarksModule } from './bookmarks/bookmarks.module';
import { FeedModule } from './feed/feed.module';
import { PostsModule } from './posts/posts.module';
import { RankingsModule } from './rankings/rankings.module';

@Module({
  imports: [PostsModule, FeedModule, BookmarksModule, RankingsModule],
})
export class CommunityModule {}
