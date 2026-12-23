import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import {
  ENTRY_CONTENT_BADGES,
  ENTRY_CREATE_BADGES,
} from 'src/badges/constants/badge-triggers.constant';
import { BadgesService } from 'src/badges/badges.service';
import { BookGenreService } from 'src/books/book-genre.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { LibraryService } from './library.service';

type MockPrismaService = {
  libraryEntry: {
    findMany: jest.Mock;
    findUnique: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
  book: {
    findUnique: jest.Mock;
    upsert: jest.Mock;
    create: jest.Mock;
  };
};

const createMockPrisma = (): MockPrismaService => ({
  libraryEntry: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  book: {
    findUnique: jest.fn(),
    upsert: jest.fn(),
    create: jest.fn(),
  },
});

const book = {
  id: 'book-1',
  isbn: '9780000000000',
  title: '토지',
  author: '박경리',
  genre: 'LITERATURE',
  publisher: '나남출판',
  coverUrl: 'https://image.example.com/cover.jpg',
  publishedAt: new Date('1994-01-01T00:00:00.000Z'),
};

const entry = {
  id: 'entry-1',
  userId: 'user-1',
  bookId: 'book-1',
  status: 'READING',
  color: '#A27873',
  isPublic: true,
  rating: null,
  noteTitle: null,
  note: null,
  startedAt: new Date('2026-01-01'),
  finishedAt: null,
  recordCreatedAt: null,
  recordUpdatedAt: null,
  sharedAt: new Date('2026-01-02'),
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-02'),
  book,
};

const NOW = new Date('2026-12-22T09:00:00.000Z');

describe('LibraryService', () => {
  let service: LibraryService;
  let mockPrisma: MockPrismaService;
  let mockGenreService: { resolveByIsbn: jest.Mock };
  let mockBadges: { evaluateSafely: jest.Mock };

  beforeEach(async () => {
    jest.useFakeTimers({ now: NOW, doNotFake: ['nextTick', 'setImmediate'] });
    mockPrisma = createMockPrisma();
    mockGenreService = { resolveByIsbn: jest.fn() };
    mockBadges = { evaluateSafely: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LibraryService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: BookGenreService, useValue: mockGenreService },
        { provide: BadgesService, useValue: mockBadges },
      ],
    }).compile();

    service = module.get<LibraryService>(LibraryService);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  // ─────────────────────────────────────────────
  // findByUser
  // ─────────────────────────────────────────────
  describe('findByUser', () => {
    it('본인이 조회하면 공개여부 필터 없이 전체 조회', async () => {
      mockPrisma.libraryEntry.findMany.mockResolvedValue([entry]);

      await service.findByUser('user-1', 'user-1');

      expect(mockPrisma.libraryEntry.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { book: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('타인이 조회하면 isPublic: true 필터 추가', async () => {
      mockPrisma.libraryEntry.findMany.mockResolvedValue([entry]);

      await service.findByUser('user-1', 'user-2');

      expect(mockPrisma.libraryEntry.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', isPublic: true },
        include: { book: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('viewerId 없으면(비로그인) isPublic: true 필터 추가', async () => {
      mockPrisma.libraryEntry.findMany.mockResolvedValue([entry]);

      await service.findByUser('user-1');

      expect(mockPrisma.libraryEntry.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', isPublic: true },
        include: { book: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('목록용 필드만 매핑해서 반환', async () => {
      mockPrisma.libraryEntry.findMany.mockResolvedValue([entry]);

      const result = await service.findByUser('user-1', 'user-1');

      expect(result).toEqual([
        {
          id: 'entry-1',
          title: '토지',
          author: '박경리',
          genre: 'LITERATURE',
          coverUrl: book.coverUrl,
          status: 'READING',
          color: '#A27873',
          isPublic: true,
        },
      ]);
    });
  });

  // ─────────────────────────────────────────────
  // findOne
  // ─────────────────────────────────────────────
  describe('findOne', () => {
    it('항목이 없으면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('공개 항목이어도 본인이 아니면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);

      await expect(service.findOne('entry-1', 'user-2')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('비공개 항목이고 본인이 아니면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

      await expect(service.findOne('entry-1', 'user-2')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('비공개 항목이어도 본인이면 조회 가능', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

      const result = await service.findOne('entry-1', 'user-1');

      expect(result.id).toBe('entry-1');
    });

    it('상세 응답에는 rating/noteTitle/note/timestamp까지 포함', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({
        ...entry,
        rating: 5,
        noteTitle: '좋았다',
        note: '자유 기록',
        recordCreatedAt: new Date('2026-01-03'),
        recordUpdatedAt: new Date('2026-01-04'),
      });

      const result = await service.findOne('entry-1', 'user-1');

      expect(result).toEqual({
        id: 'entry-1',
        title: '토지',
        author: '박경리',
        genre: 'LITERATURE',
        coverUrl: book.coverUrl,
        status: 'READING',
        color: '#A27873',
        isPublic: true,
        publisher: book.publisher,
        publishedAt: '1994-01-01',
        startedAt: '2026-01-01',
        finishedAt: null,
        rating: 5,
        noteTitle: '좋았다',
        note: '자유 기록',
        recordCreatedAt: new Date('2026-01-03'),
        recordUpdatedAt: new Date('2026-01-04'),
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      });
    });
  });

  // ─────────────────────────────────────────────
  // create
  // ─────────────────────────────────────────────
  describe('create', () => {
    const bookInput = {
      title: '토지',
      author: '박경리',
      genre: 'LITERATURE' as const,
      isbn: '9780000000000',
    };

    const noteInput = { color: '#A27873' };

    it('isbn이 있으면 upsert로 book 공유', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: bookInput, note: noteInput });

      expect(mockPrisma.book.upsert).toHaveBeenCalledWith({
        where: { isbn: bookInput.isbn },
        update: {},
        create: bookInput,
      });
      expect(mockGenreService.resolveByIsbn).not.toHaveBeenCalled();
      expect(mockPrisma.book.create).not.toHaveBeenCalled();
    });

    it('등록하면 등록 관련 뱃지를 판정', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: bookInput, note: noteInput });

      expect(mockBadges.evaluateSafely).toHaveBeenCalledWith('user-1', ENTRY_CREATE_BADGES);
    });

    it('이미 등록된 isbn이면 기존 book을 쓰고 장르 조회/upsert 하지 않음', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      const withoutGenre = {
        title: bookInput.title,
        author: bookInput.author,
        isbn: bookInput.isbn,
      };
      await service.create('user-1', { book: withoutGenre, note: noteInput });

      expect(mockPrisma.book.findUnique).toHaveBeenCalledWith({ where: { isbn: bookInput.isbn } });
      expect(mockGenreService.resolveByIsbn).not.toHaveBeenCalled();
      expect(mockPrisma.book.upsert).not.toHaveBeenCalled();
      expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
        data: { userId: 'user-1', bookId: book.id, color: noteInput.color },
        include: { book: true },
      });
    });

    it('처음 보는 isbn에 genre가 없으면 ISBN으로 장르를 조회해 저장', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);
      mockGenreService.resolveByIsbn.mockResolvedValue('HISTORY');
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      const searchedBook = {
        title: '토지',
        author: '박경리',
        isbn: '9780000000000',
        coverUrl: 'cover.jpg',
        description: '책 소개',
        sourceUrl: 'https://search.daum.net/search?q=토지',
      };
      await service.create('user-1', { book: searchedBook, note: noteInput });

      expect(mockGenreService.resolveByIsbn).toHaveBeenCalledWith('9780000000000');
      expect(mockPrisma.book.upsert).toHaveBeenCalledWith({
        where: { isbn: '9780000000000' },
        update: {},
        create: { ...searchedBook, genre: 'HISTORY' },
      });
    });

    it('출간일(publishedAt)은 Date로 바꿔 저장', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);
      mockGenreService.resolveByIsbn.mockResolvedValue('LITERATURE');
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', {
        book: {
          title: '토지',
          author: '박경리',
          isbn: '9780000000000',
          publishedAt: '1994-01-01',
        },
        note: noteInput,
      });

      expect(mockPrisma.book.upsert).toHaveBeenCalledWith({
        where: { isbn: '9780000000000' },
        update: {},
        create: {
          title: '토지',
          author: '박경리',
          isbn: '9780000000000',
          publishedAt: new Date('1994-01-01T00:00:00.000Z'),
          genre: 'LITERATURE',
        },
      });
    });

    it('book에 정의되지 않은 필드(id 등)는 저장하지 않음', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      const withExtraId = { ...bookInput, id: 'kakao-id' };
      await service.create('user-1', { book: withExtraId, note: noteInput });

      const [[upsertArgs]] = mockPrisma.book.upsert.mock.calls as [[{ create: object }]];
      expect(upsertArgs.create).not.toHaveProperty('id');
    });

    it('isbn과 genre가 모두 없으면 OTHER로 새 book 생성', async () => {
      mockPrisma.book.create.mockResolvedValue({ ...book, isbn: null, genre: 'OTHER' });
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', {
        book: { title: '수동입력', author: '작가' },
        note: noteInput,
      });

      expect(mockPrisma.book.create).toHaveBeenCalledWith({
        data: { title: '수동입력', author: '작가', genre: 'OTHER' },
      });
      expect(mockGenreService.resolveByIsbn).not.toHaveBeenCalled();
    });

    it('isbn이 없으면 항상 새 book 생성', async () => {
      const manualBook = { title: '수동입력', author: '작가', genre: 'HISTORY' as const };
      mockPrisma.book.create.mockResolvedValue({ ...book, isbn: null });
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: manualBook, note: noteInput });

      expect(mockPrisma.book.create).toHaveBeenCalledWith({ data: manualBook });
      expect(mockPrisma.book.upsert).not.toHaveBeenCalled();
    });

    it('note에는 color만 있으면 userId/bookId/color만 담아 create', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: bookInput, note: noteInput });

      expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
        data: { userId: 'user-1', bookId: 'book-1', color: '#A27873' },
        include: { book: true },
      });
    });

    it('note로 넘긴 필드만 골라서 create하고, 공개로 등록하면 공개 시각도 저장', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', {
        book: bookInput,
        note: { ...noteInput, status: 'COMPLETED', isPublic: true },
      });

      expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          bookId: 'book-1',
          color: '#A27873',
          status: 'COMPLETED',
          isPublic: true,
          sharedAt: NOW,
        },
        include: { book: true },
      });
    });

    it('비공개로 등록하면 공개 시각을 저장하지 않음', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: bookInput, note: { ...noteInput, isPublic: false } });

      expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
        data: { userId: 'user-1', bookId: 'book-1', color: '#A27873', isPublic: false },
        include: { book: true },
      });
    });

    it('별점·제목·노트를 함께 등록하면 기록 시각도 저장', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      mockPrisma.libraryEntry.create.mockResolvedValue(entry);

      await service.create('user-1', { book: bookInput, note: { ...noteInput, rating: 4 } });

      expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          bookId: 'book-1',
          color: '#A27873',
          rating: 4,
          recordCreatedAt: NOW,
          recordUpdatedAt: NOW,
        },
        include: { book: true },
      });
    });

    it('이미 서재에 있는 책이면 ConflictException (P2002), 뱃지는 판정하지 않음', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      const p2002Error = Object.assign(new Error('unique constraint'), { code: 'P2002' });
      mockPrisma.libraryEntry.create.mockRejectedValue(p2002Error);

      await expect(
        service.create('user-1', { book: bookInput, note: noteInput }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(mockBadges.evaluateSafely).not.toHaveBeenCalled();
    });

    it('P2002가 아닌 에러는 그대로 던짐', async () => {
      mockPrisma.book.upsert.mockResolvedValue(book);
      const otherError = new Error('db down');
      mockPrisma.libraryEntry.create.mockRejectedValue(otherError);

      await expect(service.create('user-1', { book: bookInput, note: noteInput })).rejects.toBe(
        otherError,
      );
    });

    describe('bookId로 등록', () => {
      it('이미 등록된 책을 찾아 book 생성/upsert 없이 그 책으로 create', async () => {
        mockPrisma.book.findUnique.mockResolvedValue(book);
        mockPrisma.libraryEntry.create.mockResolvedValue(entry);

        await service.create('user-1', { bookId: 'book-1', note: noteInput });

        expect(mockPrisma.book.findUnique).toHaveBeenCalledWith({ where: { id: 'book-1' } });
        expect(mockPrisma.book.upsert).not.toHaveBeenCalled();
        expect(mockPrisma.book.create).not.toHaveBeenCalled();
        expect(mockPrisma.libraryEntry.create).toHaveBeenCalledWith({
          data: { userId: 'user-1', bookId: 'book-1', color: '#A27873' },
          include: { book: true },
        });
      });

      it('책이 없으면 NotFoundException', async () => {
        mockPrisma.book.findUnique.mockResolvedValue(null);

        await expect(
          service.create('user-1', { bookId: 'missing', note: noteInput }),
        ).rejects.toBeInstanceOf(NotFoundException);
        expect(mockPrisma.libraryEntry.create).not.toHaveBeenCalled();
      });

      it('이미 서재에 있는 책이면 ConflictException (P2002)', async () => {
        mockPrisma.book.findUnique.mockResolvedValue(book);
        const p2002Error = Object.assign(new Error('unique constraint'), { code: 'P2002' });
        mockPrisma.libraryEntry.create.mockRejectedValue(p2002Error);

        await expect(
          service.create('user-1', { bookId: 'book-1', note: noteInput }),
        ).rejects.toBeInstanceOf(ConflictException);
      });

      it('book과 bookId를 같이 보내면 BadRequestException', async () => {
        await expect(
          service.create('user-1', { book: bookInput, bookId: 'book-1', note: noteInput }),
        ).rejects.toBeInstanceOf(BadRequestException);
        expect(mockPrisma.book.findUnique).not.toHaveBeenCalled();
        expect(mockPrisma.book.upsert).not.toHaveBeenCalled();
      });

      it('둘 다 없으면 BadRequestException', async () => {
        await expect(service.create('user-1', { note: noteInput })).rejects.toBeInstanceOf(
          BadRequestException,
        );
      });
    });
  });

  // ─────────────────────────────────────────────
  // update
  // ─────────────────────────────────────────────
  describe('update', () => {
    it('항목이 없으면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

      await expect(service.update('missing', 'user-1', {})).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(mockPrisma.libraryEntry.update).not.toHaveBeenCalled();
    });

    it('본인 항목이면 넘긴 필드만 update', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);
      mockPrisma.libraryEntry.update.mockResolvedValue({ ...entry, isPublic: false });

      await service.update('entry-1', 'user-1', { isPublic: false });

      expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { isPublic: false },
        include: { book: true },
      });
      expect(mockBadges.evaluateSafely).toHaveBeenCalledWith('user-1', ENTRY_CONTENT_BADGES);
    });

    it('note HTML은 sanitize해서 저장', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);
      mockPrisma.libraryEntry.update.mockResolvedValue(entry);

      await service.update('entry-1', 'user-1', {
        note: '<p onclick="x()">본문</p><script>alert(1)</script>',
      });

      expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { note: '<p>본문</p>', recordCreatedAt: NOW, recordUpdatedAt: NOW },
        include: { book: true },
      });
    });

    it('note에 글자가 없으면 null로 저장', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);
      mockPrisma.libraryEntry.update.mockResolvedValue(entry);

      await service.update('entry-1', 'user-1', { note: '<p></p>' });

      expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { note: null },
        include: { book: true },
      });
    });

    describe('기록 시각', () => {
      const recorded = {
        ...entry,
        rating: 4,
        noteTitle: '좋았다',
        note: '<p>본문</p>',
        recordCreatedAt: new Date('2026-01-03'),
        recordUpdatedAt: new Date('2026-01-04'),
      };

      it('이미 기록이 있으면 작성 시각은 두고 수정 시각만 갱신', async () => {
        mockPrisma.libraryEntry.findUnique.mockResolvedValue(recorded);
        mockPrisma.libraryEntry.update.mockResolvedValue(recorded);

        await service.update('entry-1', 'user-1', { rating: 5 });

        expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
          where: { id: 'entry-1' },
          data: { rating: 5, recordUpdatedAt: NOW },
          include: { book: true },
        });
      });

      it('같은 내용을 다시 저장하면 갱신하지 않음', async () => {
        mockPrisma.libraryEntry.findUnique.mockResolvedValue(recorded);
        mockPrisma.libraryEntry.update.mockResolvedValue(recorded);

        const sameRecord = { rating: 4, noteTitle: '좋았다', note: '<p>본문</p>' };
        await service.update('entry-1', 'user-1', sameRecord);

        expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
          where: { id: 'entry-1' },
          data: sameRecord,
          include: { book: true },
        });
      });

      it('기록을 모두 지우면 수정 시각만 갱신', async () => {
        const titleOnly = { ...recorded, rating: null, note: null };
        mockPrisma.libraryEntry.findUnique.mockResolvedValue(titleOnly);
        mockPrisma.libraryEntry.update.mockResolvedValue(titleOnly);

        await service.update('entry-1', 'user-1', { noteTitle: '' });

        expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
          where: { id: 'entry-1' },
          data: { noteTitle: '', recordUpdatedAt: NOW },
          include: { book: true },
        });
      });
    });

    describe('공개 시각', () => {
      it('처음 공개하면 저장', async () => {
        const neverShared = { ...entry, isPublic: false, sharedAt: null };
        mockPrisma.libraryEntry.findUnique.mockResolvedValue(neverShared);
        mockPrisma.libraryEntry.update.mockResolvedValue(entry);

        await service.update('entry-1', 'user-1', { isPublic: true });

        expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
          where: { id: 'entry-1' },
          data: { isPublic: true, sharedAt: NOW },
          include: { book: true },
        });
      });

      it.each([
        ['비공개였다가 다시 공개해도', false],
        ['이미 공개된 노트에 공개를 다시 보내도', true],
      ])('%s 처음 시각을 유지', async (_name, isPublic) => {
        mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic });
        mockPrisma.libraryEntry.update.mockResolvedValue(entry);

        await service.update('entry-1', 'user-1', { isPublic: true });

        expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
          where: { id: 'entry-1' },
          data: { isPublic: true },
          include: { book: true },
        });
      });
    });

    it('상태와 함께 보낸 읽기 날짜를 저장', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);
      mockPrisma.libraryEntry.update.mockResolvedValue(entry);

      await service.update('entry-1', 'user-1', { status: 'COMPLETED', finishedAt: '2026-12-22' });

      expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { status: 'COMPLETED', finishedAt: new Date('2026-12-22') },
        include: { book: true },
      });
    });

    it('직접 고친 날짜는 그대로 저장하고 null이면 지움', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({
        ...entry,
        finishedAt: new Date('2026-02-01'),
      });
      mockPrisma.libraryEntry.update.mockResolvedValue(entry);

      await service.update('entry-1', 'user-1', { startedAt: '2026-03-01', finishedAt: null });

      expect(mockPrisma.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { startedAt: new Date('2026-03-01'), finishedAt: null },
        include: { book: true },
      });
    });

    it('읽기 상태와 상관없이 완독일이 시작일보다 이르면 BadRequestException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);

      await expect(
        service.update('entry-1', 'user-1', { finishedAt: '2025-12-31' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(mockPrisma.libraryEntry.update).not.toHaveBeenCalled();
    });

    it('새 시작일이 저장된 완독일보다 늦으면 BadRequestException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({
        ...entry,
        finishedAt: new Date('2026-02-01'),
      });

      await expect(
        service.update('entry-1', 'user-1', { startedAt: '2026-03-01' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(mockPrisma.libraryEntry.update).not.toHaveBeenCalled();
    });

    it('남의 공개 항목이면 ForbiddenException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: true });

      await expect(service.update('entry-1', 'user-2', {})).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(mockPrisma.libraryEntry.update).not.toHaveBeenCalled();
    });

    it('남의 비공개 항목이면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

      await expect(service.update('entry-1', 'user-2', {})).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(mockPrisma.libraryEntry.update).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // remove
  // ─────────────────────────────────────────────
  describe('remove', () => {
    it('항목이 없으면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

      await expect(service.remove('missing', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
      expect(mockPrisma.libraryEntry.delete).not.toHaveBeenCalled();
    });

    it('본인 항목이면 삭제', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);

      await service.remove('entry-1', 'user-1');

      expect(mockPrisma.libraryEntry.delete).toHaveBeenCalledWith({ where: { id: 'entry-1' } });
    });

    it('남의 공개 항목이면 ForbiddenException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: true });

      await expect(service.remove('entry-1', 'user-2')).rejects.toBeInstanceOf(ForbiddenException);
      expect(mockPrisma.libraryEntry.delete).not.toHaveBeenCalled();
    });

    it('남의 비공개 항목이면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

      await expect(service.remove('entry-1', 'user-2')).rejects.toBeInstanceOf(NotFoundException);
      expect(mockPrisma.libraryEntry.delete).not.toHaveBeenCalled();
    });
  });
});
