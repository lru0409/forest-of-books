import { Injectable, UnauthorizedException } from '@nestjs/common';

import type { Prisma, User } from '@repo/db';
import { POPULAR_SORT, POST_LATEST_SORT } from 'src/common/pagination/cursor';
import { PostItemsService, postWithBookEntryInclude } from 'src/community/posts/post-items.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { FeedTab, POPULAR_WINDOW_MS } from './constants/feed.constant';
import { FeedResponseDto } from './dto';

const DEFAULT_LIMIT = 20;

@Injectable()
export class FeedService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly postItemsService: PostItemsService,
  ) {}

  async getFeed(
    viewer: User | undefined,
    tab: FeedTab,
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ): Promise<FeedResponseDto> {
    if (tab === 'following' && !viewer) {
      throw new UnauthorizedException('로그인이 필요합니다.');
    }

    const sort = tab === 'popular' ? POPULAR_SORT : POST_LATEST_SORT;

    const rows = await this.prisma.libraryEntry.findMany({
      where: { AND: [this.baseWhere(tab, viewer), sort.where(cursor)] },
      orderBy: sort.orderBy,
      take: limit + 1,
      include: postWithBookEntryInclude,
    });

    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const last = page[page.length - 1];

    return {
      items: await this.postItemsService.toPostWithBookItems(page, viewer?.id),
      nextCursor:
        hasMore && last?.sharedAt ? sort.encode({ ...last, sharedAt: last.sharedAt }) : null,
    };
  }

  private baseWhere(tab: FeedTab, viewer: User | undefined): Prisma.LibraryEntryWhereInput {
    switch (tab) {
      case 'popular':
        return { isPublic: true, sharedAt: { gte: new Date(Date.now() - POPULAR_WINDOW_MS) } };
      case 'following':
        return { isPublic: true, user: { followers: { some: { followerId: viewer?.id } } } };
      case 'latest':
        return { isPublic: true };
    }
  }
}
