import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { LATEST_SORT } from 'src/common/pagination/cursor';
import { BadgesService } from 'src/badges/badges.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { PostItemsService, postEntryInclude, postWithBookEntryInclude } from './post-items.service';
import { PostsService } from './posts.service';

type MockTx = {
  like: { createMany: jest.Mock; deleteMany: jest.Mock };
  entryView: { createMany: jest.Mock };
  libraryEntry: { update: jest.Mock };
};

type MockPrismaService = {
  book: { findUnique: jest.Mock };
  libraryEntry: { findUnique: jest.Mock; findMany: jest.Mock };
  $transaction: jest.Mock;
};
type MockPostItemsService = { toPostItems: jest.Mock; toPostWithBookItems: jest.Mock };

const recordCreatedAt = new Date('2026-01-03');
const entry = {
  id: 'entry-1',
  userId: 'author-1',
  isPublic: true,
  note: '전체 노트',
  recordCreatedAt,
};
const feedItem = { entryId: 'entry-1', notePreview: '전체 노트' };

describe('PostsService', () => {
  let service: PostsService;
  let mockPrisma: MockPrismaService;
  let mockPostItems: MockPostItemsService;
  let mockTx: MockTx;
  let mockBadges: { evaluateSafely: jest.Mock };

  beforeEach(async () => {
    mockBadges = { evaluateSafely: jest.fn() };
    mockTx = {
      like: { createMany: jest.fn(), deleteMany: jest.fn() },
      entryView: { createMany: jest.fn() },
      libraryEntry: { update: jest.fn() },
    };
    mockPrisma = {
      book: { findUnique: jest.fn() },
      libraryEntry: { findUnique: jest.fn(), findMany: jest.fn() },
      $transaction: jest
        .fn()
        .mockImplementation((callback: (tx: MockTx) => Promise<unknown>) => callback(mockTx)),
    };
    mockPostItems = {
      toPostItems: jest.fn(),
      toPostWithBookItems: jest.fn().mockResolvedValue([feedItem]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PostItemsService, useValue: mockPostItems },
        { provide: BadgesService, useValue: mockBadges },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('공개 노트는 누구나 책 정보가 담긴 카드와 전체 note를 받음', async () => {
    mockPrisma.libraryEntry.findUnique.mockResolvedValue(entry);

    const result = await service.findOne('entry-1', undefined);

    expect(mockPrisma.libraryEntry.findUnique).toHaveBeenCalledWith({
      where: { id: 'entry-1' },
      include: postWithBookEntryInclude,
    });
    expect(mockPostItems.toPostWithBookItems).toHaveBeenCalledWith([entry], undefined);
    expect(result).toEqual({ ...feedItem, note: '전체 노트', recordCreatedAt });
  });

  it('비공개 노트도 작성자 본인은 조회 가능', async () => {
    mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

    const result = await service.findOne('entry-1', 'author-1');

    expect(result).toEqual({ ...feedItem, note: '전체 노트', recordCreatedAt });
  });

  it('비공개 노트는 다른 유저에게 NotFoundException', async () => {
    mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

    await expect(service.findOne('entry-1', 'other-user')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(mockPostItems.toPostWithBookItems).not.toHaveBeenCalled();
  });

  it('비공개 노트는 비로그인에게 NotFoundException', async () => {
    mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...entry, isPublic: false });

    await expect(service.findOne('entry-1', undefined)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('노트가 없으면 NotFoundException', async () => {
    mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
  });

  describe('like', () => {
    it('공개 노트면 좋아요를 만들고 새로 생긴 경우에만 likeCount를 올림', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ isPublic: true, userId: 'author-1' });
      mockTx.like.createMany.mockResolvedValue({ count: 1 });

      await service.like('entry-1', 'user-1');

      expect(mockPrisma.libraryEntry.findUnique).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        select: { isPublic: true, userId: true },
      });
      expect(mockTx.like.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'user-1', entryId: 'entry-1' }],
        skipDuplicates: true,
      });
      expect(mockTx.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { likeCount: { increment: 1 } },
      });
    });

    it('새로 좋아요하면 누른 유저의 좋아요 요정, 작성자의 사랑받는 기록 뱃지를 판정', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ isPublic: true, userId: 'author-1' });
      mockTx.like.createMany.mockResolvedValue({ count: 1 });

      await service.like('entry-1', 'user-1');

      expect(mockBadges.evaluateSafely).toHaveBeenCalledTimes(2);
      expect(mockBadges.evaluateSafely).toHaveBeenCalledWith('user-1', ['LIKE_FAIRY']);
      expect(mockBadges.evaluateSafely).toHaveBeenCalledWith('author-1', ['LOVED_WRITER']);
    });

    it('이미 좋아요한 상태면 likeCount를 올리지 않고 뱃지도 판정하지 않음 (멱등)', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ isPublic: true, userId: 'author-1' });
      mockTx.like.createMany.mockResolvedValue({ count: 0 });

      await service.like('entry-1', 'user-1');

      expect(mockTx.libraryEntry.update).not.toHaveBeenCalled();
      expect(mockBadges.evaluateSafely).not.toHaveBeenCalled();
    });

    it.each([
      ['비공개 노트', { isPublic: false }],
      ['없는 노트', null],
    ])('%s는 NotFoundException', async (_name, found) => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(found);

      await expect(service.like('entry-1', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('unlike', () => {
    it('좋아요가 있었으면 지우고 likeCount를 내림 (공개 여부 확인 없음)', async () => {
      mockTx.like.deleteMany.mockResolvedValue({ count: 1 });

      await service.unlike('entry-1', 'user-1');

      expect(mockPrisma.libraryEntry.findUnique).not.toHaveBeenCalled();
      expect(mockTx.like.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', entryId: 'entry-1' },
      });
      expect(mockTx.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { likeCount: { decrement: 1 } },
      });
    });

    it('좋아요가 없었으면 likeCount를 내리지 않음 (멱등)', async () => {
      mockTx.like.deleteMany.mockResolvedValue({ count: 0 });

      await service.unlike('entry-1', 'user-1');

      expect(mockTx.libraryEntry.update).not.toHaveBeenCalled();
    });
  });

  describe('recordView', () => {
    const NOW = new Date('2026-03-04T23:59:59.000Z');

    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(NOW);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const publicEntry = { id: 'entry-1', userId: 'author-1', isPublic: true };

    it('로그인 유저는 user id를 키로, UTC 날짜 단위로 기록하고 새로 생기면 viewCount를 올림', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(publicEntry);
      mockTx.entryView.createMany.mockResolvedValue({ count: 1 });

      await service.recordView('entry-1', 'viewer-1', '1.2.3.4');

      expect(mockPrisma.libraryEntry.findUnique).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        select: { id: true, userId: true, isPublic: true },
      });
      expect(mockTx.entryView.createMany).toHaveBeenCalledWith({
        data: [
          {
            entryId: 'entry-1',
            viewerKey: 'user:viewer-1',
            day: new Date('2026-03-04T00:00:00.000Z'),
          },
        ],
        skipDuplicates: true,
      });
      expect(mockTx.libraryEntry.update).toHaveBeenCalledWith({
        where: { id: 'entry-1' },
        data: { viewCount: { increment: 1 } },
      });
      expect(mockBadges.evaluateSafely).toHaveBeenCalledWith('author-1', ['HOT_NOTE']);
    });

    it('비로그인은 IP 해시를 키로 쓰고 IP 원문은 저장하지 않음', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(publicEntry);
      mockTx.entryView.createMany.mockResolvedValue({ count: 1 });

      await service.recordView('entry-1', undefined, '1.2.3.4');

      expect(mockTx.entryView.createMany).toHaveBeenCalledWith({
        data: [
          {
            entryId: 'entry-1',
            // sha256('1.2.3.4')
            viewerKey: 'ip:6694f83c9f476da31f5df6bcc520034e7e57d421d247b9d34f49edbfc84a764c',
            day: new Date('2026-03-04T00:00:00.000Z'),
          },
        ],
        skipDuplicates: true,
      });
    });

    it('이미 오늘 센 조회자면 viewCount를 올리지 않고 뱃지도 판정하지 않음', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(publicEntry);
      mockTx.entryView.createMany.mockResolvedValue({ count: 0 });

      await service.recordView('entry-1', 'viewer-1', '1.2.3.4');

      expect(mockTx.libraryEntry.update).not.toHaveBeenCalled();
      expect(mockBadges.evaluateSafely).not.toHaveBeenCalled();
    });

    it('작성자 본인의 조회는 비공개 노트여도 조용히 무시', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...publicEntry, isPublic: false });

      await service.recordView('entry-1', 'author-1', '1.2.3.4');

      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('다른 유저/비로그인이 비공개 노트를 조회하면 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ ...publicEntry, isPublic: false });

      await expect(service.recordView('entry-1', 'viewer-1', '1.2.3.4')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('없는 노트는 NotFoundException', async () => {
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

      await expect(service.recordView('missing', 'viewer-1', '1.2.3.4')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findByBook', () => {
    const t = (day: number) => new Date(`2026-01-0${day}T00:00:00.000Z`);

    beforeEach(() => {
      mockPrisma.book.findUnique.mockResolvedValue({ id: 'book-1' });
      mockPrisma.libraryEntry.findMany.mockResolvedValue([]);
      mockPostItems.toPostItems.mockImplementation((rows: unknown[]) => Promise.resolve(rows));
    });

    it('책이 없으면 NotFoundException', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);

      await expect(service.findByBook('missing', undefined)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(mockPrisma.libraryEntry.findMany).not.toHaveBeenCalled();
    });

    it('그 책의 공개 노트를 최신순으로 limit+1개 조회', async () => {
      await service.findByBook('book-1', undefined, undefined, 10);

      expect(mockPrisma.libraryEntry.findMany).toHaveBeenCalledWith({
        where: { bookId: 'book-1', isPublic: true },
        orderBy: LATEST_SORT.orderBy,
        take: 11,
        include: postEntryInclude,
      });
    });

    it('cursor가 있으면 keyset 조건을 추가', async () => {
      const cursor = LATEST_SORT.encode({ createdAt: t(5), id: 'e-9' });

      await service.findByBook('book-1', undefined, cursor, 10);

      expect(mockPrisma.libraryEntry.findMany).toHaveBeenCalledWith({
        where: {
          bookId: 'book-1',
          isPublic: true,
          OR: [{ createdAt: { lt: t(5) } }, { createdAt: t(5), id: { lt: 'e-9' } }],
        },
        orderBy: LATEST_SORT.orderBy,
        take: 11,
        include: postEntryInclude,
      });
    });

    it('limit+1개가 조회되면 limit개만 변환하고 마지막 항목으로 nextCursor 생성', async () => {
      const rows = [
        { id: 'e-3', createdAt: t(3) },
        { id: 'e-2', createdAt: t(2) },
        { id: 'e-1', createdAt: t(1) },
      ];
      mockPrisma.libraryEntry.findMany.mockResolvedValue(rows);

      const result = await service.findByBook('book-1', 'user-1', undefined, 2);

      expect(mockPostItems.toPostItems).toHaveBeenCalledWith(rows.slice(0, 2), 'user-1');
      expect(result).toEqual({
        items: rows.slice(0, 2),
        nextCursor: LATEST_SORT.encode({ createdAt: t(2), id: 'e-2' }),
      });
    });
  });
});
