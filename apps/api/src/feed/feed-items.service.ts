import { Injectable } from '@nestjs/common';

import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';

import { FeedItemResponseDto, NoteItemResponseDto } from './dto';

const NOTE_PREVIEW_LENGTH = 200;

export const noteEntryInclude = {
  user: { select: { id: true, nickname: true, profileImage: true } },
} satisfies Prisma.LibraryEntryInclude;

export type NoteEntry = Prisma.LibraryEntryGetPayload<{ include: typeof noteEntryInclude }>;

export const feedEntryInclude = {
  ...noteEntryInclude,
  book: true,
} satisfies Prisma.LibraryEntryInclude;

export type FeedEntry = Prisma.LibraryEntryGetPayload<{ include: typeof feedEntryInclude }>;

interface NoteViewerState {
  likedEntryIds: Set<string>;
  bookmarkedEntryIds: Set<string>;
  followingIds: Set<string>;
}

@Injectable()
export class FeedItemsService {
  constructor(private readonly prisma: PrismaService) {}

  async toNoteItems(
    entries: NoteEntry[],
    viewerId: string | undefined,
  ): Promise<NoteItemResponseDto[]> {
    if (entries.length === 0) return [];

    const viewerState = viewerId
      ? await this.getNoteViewerState(entries, viewerId)
      : emptyNoteViewerState();

    return entries.map((entry) => toNoteItem(entry, viewerState));
  }

  async toFeedItems(
    entries: FeedEntry[],
    viewerId: string | undefined,
  ): Promise<FeedItemResponseDto[]> {
    if (entries.length === 0) return [];

    const [viewerState, myEntryIdByBookId] = viewerId
      ? await Promise.all([
          this.getNoteViewerState(entries, viewerId),
          this.getMyEntryIdByBookId(entries, viewerId),
        ])
      : [emptyNoteViewerState(), new Map<string, string>()];

    return entries.map((entry) => ({
      ...toNoteItem(entry, viewerState),
      book: {
        id: entry.book.id,
        title: entry.book.title,
        author: entry.book.author,
        coverUrl: entry.book.coverUrl,
        genre: entry.book.genre,
      },
      myLibraryEntryId: myEntryIdByBookId.get(entry.bookId) ?? null,
    }));
  }

  private async getNoteViewerState(
    entries: NoteEntry[],
    viewerId: string,
  ): Promise<NoteViewerState> {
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
    entries: FeedEntry[],
    viewerId: string,
  ): Promise<Map<string, string>> {
    const bookIds = [...new Set(entries.map((entry) => entry.bookId))];
    const myEntries = await this.prisma.libraryEntry.findMany({
      where: { userId: viewerId, bookId: { in: bookIds } },
      select: { id: true, bookId: true },
    });
    return new Map(myEntries.map((entry) => [entry.bookId, entry.id]));
  }
}

function toNoteItem(entry: NoteEntry, viewerState: NoteViewerState): NoteItemResponseDto {
  return {
    entryId: entry.id,
    user: {
      id: entry.user.id,
      nickname: entry.user.nickname,
      profileImage: entry.user.profileImage,
      isFollowing: viewerState.followingIds.has(entry.userId),
    },
    rating: entry.rating,
    comment: entry.comment,
    notePreview: toNotePreview(entry.note),
    createdAt: entry.createdAt,
    likeCount: entry.likeCount,
    viewCount: entry.viewCount,
    isLiked: viewerState.likedEntryIds.has(entry.id),
    isBookmarked: viewerState.bookmarkedEntryIds.has(entry.id),
  };
}

function emptyNoteViewerState(): NoteViewerState {
  return {
    likedEntryIds: new Set(),
    bookmarkedEntryIds: new Set(),
    followingIds: new Set(),
  };
}

function toNotePreview(note: string | null): string | null {
  if (note === null) return null;

  // 서로게이트 쌍(이모지 등)이 중간에 잘리지 않도록 코드 포인트 기준으로 자른다
  const chars = Array.from(note);
  if (chars.length <= NOTE_PREVIEW_LENGTH) return note;
  return `${chars.slice(0, NOTE_PREVIEW_LENGTH).join('')}…`;
}
