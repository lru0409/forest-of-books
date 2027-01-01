import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import type { Book, LibraryEntry } from '@repo/db';
import {
  ENTRY_CONTENT_BADGES,
  ENTRY_CREATE_BADGES,
} from 'src/badges/constants/badge-triggers.constant';
import { BadgesService } from 'src/badges/badges.service';
import { BookGenreService } from 'src/books/book-genre.service';
import { BooksService } from 'src/books/books.service';
import { dateToYmd, ymdToDate } from 'src/common/date/date';
import { sanitizeNoteHtml } from 'src/common/note-html/note-html';
import { PrismaService } from 'src/prisma/prisma.service';

import {
  CreateLibraryEntryDto,
  CreateLibraryEntryUnsharedBookDto,
  LibraryEntryDetailResponseDto,
  LibraryEntryListItemResponseDto,
  UpdateLibraryEntryDto,
} from './dto';

@Injectable()
export class LibraryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly booksService: BooksService,
    private readonly bookGenreService: BookGenreService,
    private readonly badgesService: BadgesService,
  ) {}

  async findByUser(userId: string, viewerId?: string): Promise<LibraryEntryListItemResponseDto[]> {
    const isOwner = viewerId === userId;

    const entries = await this.prisma.libraryEntry.findMany({
      where: { userId, ...(!isOwner && { isPublic: true }) },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });

    return entries.map((entry) => this.toListItemDto(entry));
  }

  async findOne(entryId: string, currentUserId: string): Promise<LibraryEntryDetailResponseDto> {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { id: entryId },
      include: { book: true },
    });
    if (!entry || entry.userId !== currentUserId) {
      throw new NotFoundException('서재 항목을 찾을 수 없습니다.');
    }

    return this.toDetailDto(entry);
  }

  async create(userId: string, dto: CreateLibraryEntryDto): Promise<LibraryEntryDetailResponseDto> {
    const book = await this.resolveBookForNewEntry(dto);
    const note = dto.note ?? {};

    try {
      const entry = await this.prisma.libraryEntry.create({
        data: {
          userId,
          bookId: book.id,
          ...(note.status !== undefined && { status: note.status }),
          ...(note.isPublic !== undefined && { isPublic: note.isPublic }),
          ...(note.isPublic && { sharedAt: new Date() }),
          ...this.toRecordData(note),
        },
        include: { book: true },
      });

      await this.badgesService.evaluateSafely(userId, ENTRY_CREATE_BADGES);

      return this.toDetailDto(entry);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('이미 서재에 추가된 책입니다.');
      }
      throw error;
    }
  }

  async update(
    entryId: string,
    currentUserId: string,
    dto: UpdateLibraryEntryDto,
  ): Promise<LibraryEntryDetailResponseDto> {
    const current = await this.ensureCanEdit(entryId, currentUserId);

    const startedAt = dto.startedAt !== undefined ? dto.startedAt : dateToYmd(current.startedAt);
    const finishedAt =
      dto.finishedAt !== undefined ? dto.finishedAt : dateToYmd(current.finishedAt);
    if (startedAt !== null && finishedAt !== null && finishedAt < startedAt) {
      throw new BadRequestException('완독일은 읽기 시작일보다 빠를 수 없습니다.');
    }

    const entry = await this.prisma.libraryEntry.update({
      where: { id: entryId },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.startedAt !== undefined && { startedAt: ymdToDate(dto.startedAt) }),
        ...(dto.finishedAt !== undefined && { finishedAt: ymdToDate(dto.finishedAt) }),
        ...(dto.isPublic !== undefined && { isPublic: dto.isPublic }),
        ...(dto.isPublic && !current.sharedAt && { sharedAt: new Date() }), // 처음 공개할 때만 저장
        ...this.toRecordData(dto, current),
      },
      include: { book: true },
    });

    await this.badgesService.evaluateSafely(currentUserId, ENTRY_CONTENT_BADGES);

    return this.toDetailDto(entry);
  }

  async remove(entryId: string, currentUserId: string): Promise<void> {
    await this.ensureCanEdit(entryId, currentUserId);

    await this.prisma.libraryEntry.delete({ where: { id: entryId } });
  }

  private async resolveBookForNewEntry({
    isbn,
    bookId,
    unsharedBook,
  }: CreateLibraryEntryDto): Promise<Book> {
    if ([isbn, bookId, unsharedBook].filter(Boolean).length > 1) {
      throw new BadRequestException('isbn, bookId, unsharedBook 중 하나만 보내주세요.');
    }

    if (unsharedBook) {
      return this.prisma.book.create({
        data: { ...this.toBookData(unsharedBook), genre: unsharedBook.genre ?? 'OTHER' },
      });
    }

    if (bookId) {
      const book = await this.prisma.book.findUnique({ where: { id: bookId } });
      if (!book) throw new NotFoundException('책을 찾을 수 없습니다.');
      return book;
    }

    if (!isbn) {
      throw new BadRequestException('isbn, bookId, unsharedBook 중 하나가 필요합니다.');
    }

    // isbn으로 등록하는 책은 모든 유저가 공유하므로, 처음 등록될 때 카카오와 국립중앙도서관에서 조회한 값만 저장한다
    const existing = await this.prisma.book.findUnique({ where: { isbn } });
    if (existing) return existing;

    const kakaoBook = await this.booksService.findByIsbn(isbn);
    if (!kakaoBook?.isbn) throw new NotFoundException('책을 찾을 수 없습니다.');

    // ISBN10으로 요청해도 카카오가 알려준 ISBN13으로 저장한다
    const sharedIsbn = kakaoBook.isbn;
    return this.prisma.book.upsert({
      where: { isbn: sharedIsbn },
      update: {},
      create: {
        ...this.toBookData(kakaoBook),
        isbn: sharedIsbn,
        genre: await this.bookGenreService.resolveByIsbn(sharedIsbn),
      },
    });
  }

  // Book에 저장할 필드만 골라 쓴다 (검색 결과의 id 같은 값이 섞이지 않도록)
  private toBookData(book: Omit<CreateLibraryEntryUnsharedBookDto, 'genre'>) {
    const { title, author, publisher, coverUrl, description, sourceUrl, publishedAt } = book;
    return {
      title,
      author,
      publisher,
      coverUrl,
      description,
      sourceUrl,
      ...(publishedAt !== undefined && { publishedAt: ymdToDate(publishedAt) }),
    };
  }

  private async ensureCanEdit(entryId: string, currentUserId: string): Promise<LibraryEntry> {
    const entry = await this.prisma.libraryEntry.findUnique({ where: { id: entryId } });
    if (!entry) throw new NotFoundException('서재 항목을 찾을 수 없습니다.');
    if (entry.userId === currentUserId) return entry;

    if (entry.isPublic) {
      throw new ForbiddenException('본인 서재 항목만 수정할 수 있습니다.');
    }
    throw new NotFoundException('서재 항목을 찾을 수 없습니다.');
  }

  private toRecordData(
    dto: Pick<UpdateLibraryEntryDto, 'rating' | 'noteTitle' | 'note'>,
    current?: LibraryEntry,
  ) {
    const record = {
      ...(dto.rating !== undefined && { rating: dto.rating }),
      ...(dto.noteTitle !== undefined && { noteTitle: dto.noteTitle }),
      ...(dto.note !== undefined && { note: sanitizeNoteHtml(dto.note) }),
    };

    const next = { ...current, ...record };
    const isChanged =
      (next.rating ?? null) !== (current?.rating ?? null) ||
      (next.noteTitle || null) !== (current?.noteTitle || null) ||
      (next.note || null) !== (current?.note || null);
    if (!isChanged) return record;

    const now = new Date();
    return {
      ...record,
      recordUpdatedAt: now,
      ...(!current?.recordCreatedAt && { recordCreatedAt: now }),
    };
  }

  private toListItemDto(entry: LibraryEntry & { book: Book }): LibraryEntryListItemResponseDto {
    return {
      id: entry.id,
      title: entry.book.title,
      author: entry.book.author,
      genre: entry.book.genre,
      coverUrl: entry.book.coverUrl,
      status: entry.status,
      isPublic: entry.isPublic,
    };
  }

  private toDetailDto(entry: LibraryEntry & { book: Book }): LibraryEntryDetailResponseDto {
    return {
      ...this.toListItemDto(entry),
      publisher: entry.book.publisher,
      publishedAt: dateToYmd(entry.book.publishedAt),
      startedAt: dateToYmd(entry.startedAt),
      finishedAt: dateToYmd(entry.finishedAt),
      rating: entry.rating,
      noteTitle: entry.noteTitle,
      note: entry.note,
      recordCreatedAt: entry.recordCreatedAt,
      recordUpdatedAt: entry.recordUpdatedAt,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
  }
}
