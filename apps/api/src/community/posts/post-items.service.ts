import { Injectable } from '@nestjs/common';

import type { Prisma } from '@repo/db';
import { noteHtmlToText } from 'src/common/note-html/note-html';
import { PrismaService } from 'src/prisma/prisma.service';

import { PostWithBookItemResponseDto, PostItemResponseDto } from './dto';

const NOTE_PREVIEW_LENGTH = 200;

export const postEntryInclude = {
  user: { select: { id: true, nickname: true, profileImage: true } },
} satisfies Prisma.LibraryEntryInclude;

export type PostEntry = Prisma.LibraryEntryGetPayload<{ include: typeof postEntryInclude }>;

export const postWithBookEntryInclude = {
  ...postEntryInclude,
  book: true,
} satisfies Prisma.LibraryEntryInclude;

export type PostWithBookEntry = Prisma.LibraryEntryGetPayload<{
  include: typeof postWithBookEntryInclude;
}>;

interface PostViewerState {
  likedEntryIds: Set<string>;
  bookmarkedEntryIds: Set<string>;
  followingIds: Set<string>;
}

@Injectable()
export class PostItemsService {
  constructor(private readonly prisma: PrismaService) {}

  async toPostItems(
    entries: PostEntry[],
    viewerId: string | undefined,
  ): Promise<PostItemResponseDto[]> {
    if (entries.length === 0) return [];

    const viewerState = viewerId
      ? await this.getPostViewerState(entries, viewerId)
      : this.emptyPostViewerState();

    return entries.map((entry) => this.toPostItem(entry, viewerState));
  }

  async toPostWithBookItems(
    entries: PostWithBookEntry[],
    viewerId: string | undefined,
  ): Promise<PostWithBookItemResponseDto[]> {
    if (entries.length === 0) return [];

    const [viewerState, myEntryIdByBookId] = viewerId
      ? await Promise.all([
          this.getPostViewerState(entries, viewerId),
          this.getMyEntryIdByBookId(entries, viewerId),
        ])
      : [this.emptyPostViewerState(), new Map<string, string>()];

    return entries.map((entry) => ({
      ...this.toPostItem(entry, viewerState),
      book: {
        id: entry.book.id,
        title: entry.book.title,
        author: entry.book.author,
        publisher: entry.book.publisher,
        coverUrl: entry.book.coverUrl,
        genre: entry.book.genre,
      },
      myLibraryEntryId: myEntryIdByBookId.get(entry.bookId) ?? null,
    }));
  }

  private async getPostViewerState(
    entries: PostEntry[],
    viewerId: string,
  ): Promise<PostViewerState> {
    const entryIds = entries.map((entry) => entry.id);
    const authorIds = [...new Set(entries.map((entry) => entry.userId))];

    const [likes, bookmarks, follows] = await Promise.all([
      this.prisma.like.findMany({
        where: { userId: viewerId, entryId: { in: entryIds } },
        select: { entryId: true },
      }),
      this.prisma.bookmark.findMany({
        where: { userId: viewerId, entryId: { in: entryIds } },
        select: { entryId: true },
      }),
      this.prisma.follow.findMany({
        where: { followerId: viewerId, followingId: { in: authorIds } },
        select: { followingId: true },
      }),
    ]);

    return {
      likedEntryIds: new Set(likes.map((like) => like.entryId)),
      bookmarkedEntryIds: new Set(bookmarks.map((bookmark) => bookmark.entryId)),
      followingIds: new Set(follows.map((follow) => follow.followingId)),
    };
  }

  private async getMyEntryIdByBookId(
    entries: PostWithBookEntry[],
    viewerId: string,
  ): Promise<Map<string, string>> {
    const bookIds = [...new Set(entries.map((entry) => entry.bookId))];
    const myEntries = await this.prisma.libraryEntry.findMany({
      where: { userId: viewerId, bookId: { in: bookIds } },
      select: { id: true, bookId: true },
    });
    return new Map(myEntries.map((entry) => [entry.bookId, entry.id]));
  }

  private toPostItem(entry: PostEntry, viewerState: PostViewerState): PostItemResponseDto {
    return {
      entryId: entry.id,
      user: {
        id: entry.user.id,
        nickname: entry.user.nickname,
        profileImage: entry.user.profileImage,
        isFollowing: viewerState.followingIds.has(entry.userId),
      },
      rating: entry.rating,
      noteTitle: entry.noteTitle,
      notePreview: this.toNotePreview(entry.note),
      sharedAt: entry.sharedAt,
      likeCount: entry.likeCount,
      viewCount: entry.viewCount,
      isLiked: viewerState.likedEntryIds.has(entry.id),
      isBookmarked: viewerState.bookmarkedEntryIds.has(entry.id),
    };
  }

  private emptyPostViewerState(): PostViewerState {
    return {
      likedEntryIds: new Set(),
      bookmarkedEntryIds: new Set(),
      followingIds: new Set(),
    };
  }

  private toNotePreview(note: string | null): string | null {
    if (note === null) return null;
    const text = noteHtmlToText(note); // html을 평문으로 변환
    const chars = Array.from(text); // 서로게이트 쌍(이모지 등)이 중간에 잘리지 않도록 코드 포인트 기준으로 자름
    if (chars.length <= NOTE_PREVIEW_LENGTH) return text;
    return `${chars.slice(0, NOTE_PREVIEW_LENGTH).join('')}…`;
  }
}
