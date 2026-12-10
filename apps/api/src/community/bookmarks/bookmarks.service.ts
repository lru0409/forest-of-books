import { Injectable, NotFoundException } from '@nestjs/common';

import { BadgesService } from 'src/badges/badges.service';
import { LATEST_SORT } from 'src/common/pagination/cursor';
import { PostItemsService, postWithBookEntryInclude } from 'src/community/posts/post-items.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { BookmarkItemResponseDto, BookmarkListResponseDto } from './dto';

const DEFAULT_LIMIT = 20;

@Injectable()
export class BookmarksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly postItemsService: PostItemsService,
    private readonly badgesService: BadgesService,
  ) {}

  async findMine(
    userId: string,
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ): Promise<BookmarkListResponseDto> {
    const rows = await this.prisma.bookmark.findMany({
      where: { userId, ...LATEST_SORT.where(cursor) },
      orderBy: LATEST_SORT.orderBy,
      take: limit + 1,
      include: { entry: { include: postWithBookEntryInclude } },
    });

    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);

    // 공개 노트이거나 내 노트면 내용을 보여주고, 그 외(작성자가 비공개로 전환)는 자리표시만 남긴다
    const available = page.filter((row) => row.entry.isPublic || row.entry.userId === userId);
    const postItems = await this.postItemsService.toPostWithBookItems(
      available.map((row) => row.entry),
      userId,
    );
    const postByEntryId = new Map(postItems.map((item) => [item.entryId, item]));

    const items: BookmarkItemResponseDto[] = page.map((row) => {
      const post = postByEntryId.get(row.entryId) ?? null;
      return {
        bookmarkId: row.id,
        entryId: row.entryId,
        createdAt: row.createdAt,
        isAvailable: post !== null,
        post,
      };
    });

    const last = page[page.length - 1];
    return {
      items,
      nextCursor:
        hasMore && last ? LATEST_SORT.encode({ createdAt: last.createdAt, id: last.id }) : null,
    };
  }

  async add(entryId: string, userId: string): Promise<void> {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { id: entryId },
      select: { isPublic: true, userId: true },
    });
    if (!entry?.isPublic) throw new NotFoundException('노트를 찾을 수 없습니다.');

    const { count } = await this.prisma.bookmark.createMany({
      data: [{ userId, entryId }],
      skipDuplicates: true,
    });

    if (count > 0) {
      await Promise.all([
        this.badgesService.evaluateSafely(userId, ['COLLECTOR']),
        this.badgesService.evaluateSafely(entry.userId, ['KEEPER_PICK']),
      ]);
    }
  }

  async remove(entryId: string, userId: string): Promise<void> {
    await this.prisma.bookmark.deleteMany({ where: { userId, entryId } });
  }
}
