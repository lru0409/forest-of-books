import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { Genre, ReadingStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';

import { BadgesService } from './badges.service';
import { BADGE_CODES } from './constants/badge-rules.constant';

type MockPrismaService = {
  user: { findUnique: jest.Mock; update: jest.Mock };
  userBadge: { findMany: jest.Mock; findUnique: jest.Mock; createMany: jest.Mock };
  libraryEntry: { count: jest.Mock; aggregate: jest.Mock };
  book: { groupBy: jest.Mock };
  follow: { count: jest.Mock };
  like: { count: jest.Mock };
  bookmark: { count: jest.Mock };
};

const createMockPrisma = (): MockPrismaService => ({
  user: { findUnique: jest.fn(), update: jest.fn() },
  userBadge: { findMany: jest.fn(), findUnique: jest.fn(), createMany: jest.fn() },
  libraryEntry: { count: jest.fn(), aggregate: jest.fn() },
  book: { groupBy: jest.fn() },
  follow: { count: jest.fn() },
  like: { count: jest.fn() },
  bookmark: { count: jest.fn() },
});

const NOW = new Date('2026-12-10T00:00:00.000Z');

describe('BadgesService', () => {
  let service: BadgesService;
  let mockPrisma: MockPrismaService;

  beforeEach(async () => {
    jest.useFakeTimers({ now: NOW });
    mockPrisma = createMockPrisma();
    mockPrisma.userBadge.findMany.mockResolvedValue([]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [BadgesService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<BadgesService>(BadgesService);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  // 조건을 만족하면 그 뱃지 하나만 createMany로 부여되는지 확인한다
  const expectAwarded = (badgeCode: string) => {
    expect(mockPrisma.userBadge.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', badgeCode }],
      skipDuplicates: true,
    });
  };

  // ─────────────────────────────────────────────
  // evaluate
  // ─────────────────────────────────────────────
  describe('evaluate', () => {
    it('이미 가진 뱃지는 조건을 검사하지 않는다', async () => {
      mockPrisma.userBadge.findMany.mockResolvedValue([{ badgeCode: 'FIRST_COMPLETE' }]);

      await service.evaluate('user-1', ['FIRST_COMPLETE']);

      expect(mockPrisma.userBadge.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', badgeCode: { in: ['FIRST_COMPLETE'] } },
        select: { badgeCode: true },
      });
      expect(mockPrisma.libraryEntry.count).not.toHaveBeenCalled();
      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
    });

    it('조건을 만족한 뱃지만 부여한다', async () => {
      mockPrisma.libraryEntry.count
        .mockResolvedValueOnce(1) // first-complete: 완독 1권
        .mockResolvedValueOnce(14); // avid-reader: 등록 14권

      await service.evaluate('user-1', ['FIRST_COMPLETE', 'AVID_READER']);

      expect(mockPrisma.libraryEntry.count).toHaveBeenNthCalledWith(1, {
        where: { status: ReadingStatus.COMPLETED, userId: 'user-1' },
      });
      expect(mockPrisma.libraryEntry.count).toHaveBeenNthCalledWith(2, {
        where: { userId: 'user-1' },
      });
      expectAwarded('FIRST_COMPLETE');
    });

    it('만족한 조건이 없으면 저장하지 않는다', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(0);

      await service.evaluate('user-1', ['FIRST_COMPLETE']);

      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // evaluateSafely
  // ─────────────────────────────────────────────
  describe('evaluateSafely', () => {
    it('판정에 성공하면 evaluate와 같이 뱃지를 부여한다', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(1);

      await service.evaluateSafely('user-1', ['FIRST_COMPLETE']);

      expectAwarded('FIRST_COMPLETE');
    });

    it('판정 중 에러가 나도 던지지 않고 로그만 남긴다', async () => {
      const loggerError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
      mockPrisma.libraryEntry.count.mockRejectedValue(new Error('db down'));

      await expect(service.evaluateSafely('user-1', ['FIRST_COMPLETE'])).resolves.toBeUndefined();

      expect(loggerError).toHaveBeenCalledTimes(1);
      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
      loggerError.mockRestore();
    });
  });

  // ─────────────────────────────────────────────
  // 판정 조건 경계값
  // ─────────────────────────────────────────────
  describe('판정 조건', () => {
    it.each([
      ['COMPLETIONIST', 30],
      ['AVID_READER', 15],
      ['BOOK_WORM', 30],
      ['CRITIC', 20],
      ['HARSH_CRITIC', 5],
      ['NOTE_KEEPER', 10],
    ] as const)(
      '%s: 기준 수(%i) 이상이면 부여, 하나 모자라면 부여하지 않는다',
      async (code, min) => {
        mockPrisma.libraryEntry.count.mockResolvedValueOnce(min - 1);
        await service.evaluate('user-1', [code]);
        expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();

        mockPrisma.libraryEntry.count.mockResolvedValueOnce(min);
        await service.evaluate('user-1', [code]);
        expectAwarded(code);
      },
    );

    it('critic: 별점과 비어 있지 않은 노트 본문을 함께 남긴 기록만 센다', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(0);

      await service.evaluate('user-1', ['CRITIC']);

      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { userId: 'user-1', rating: { not: null }, note: { not: null, notIn: [''] } },
      });
    });

    it('harsh-critic: 별점 2점 이하를 센다', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(0);

      await service.evaluate('user-1', ['HARSH_CRITIC']);

      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { rating: { lte: 2 }, userId: 'user-1' },
      });
    });

    it('first-public: 공개 노트가 1개 이상이면 부여', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(1);

      await service.evaluate('user-1', ['FIRST_PUBLIC']);

      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { isPublic: true, userId: 'user-1' },
      });
      expectAwarded('FIRST_PUBLIC');
    });

    it('hot-note: 조회수 100 이상인 노트가 있으면 부여', async () => {
      mockPrisma.libraryEntry.count.mockResolvedValue(1);

      await service.evaluate('user-1', ['HOT_NOTE']);

      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { viewCount: { gte: 100 }, userId: 'user-1' },
      });
      expectAwarded('HOT_NOTE');
    });

    it('omnivore-reader: OTHER를 뺀 장르가 6개 이상이면 부여', async () => {
      mockPrisma.book.groupBy.mockResolvedValue(
        [
          Genre.LITERATURE,
          Genre.SCIENCE,
          Genre.HISTORY,
          Genre.TRAVEL,
          Genre.COMICS,
          Genre.TEEN,
        ].map((genre) => ({ genre })),
      );

      await service.evaluate('user-1', ['OMNIVORE_READER']);

      expect(mockPrisma.book.groupBy).toHaveBeenCalledWith({
        by: ['genre'],
        where: { genre: { not: Genre.OTHER }, libraryEntries: { some: { userId: 'user-1' } } },
      });
      expectAwarded('OMNIVORE_READER');
    });

    it('omnivore-reader: 장르가 5개면 부여하지 않는다', async () => {
      mockPrisma.book.groupBy.mockResolvedValue(
        [Genre.LITERATURE, Genre.SCIENCE, Genre.HISTORY, Genre.TRAVEL, Genre.COMICS].map(
          (genre) => ({ genre }),
        ),
      );

      await service.evaluate('user-1', ['OMNIVORE_READER']);

      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
    });

    describe('PICKY_READER', () => {
      const groups = (counts: Partial<Record<Genre, number>>) =>
        Object.entries(counts).map(([genre, count]) => ({ genre, _count: { _all: count } }));

      it('10권 중 한 장르가 7권이면 부여', async () => {
        mockPrisma.book.groupBy.mockResolvedValue(
          groups({ [Genre.LITERATURE]: 7, [Genre.SCIENCE]: 3 }),
        );

        await service.evaluate('user-1', ['PICKY_READER']);

        expect(mockPrisma.book.groupBy).toHaveBeenCalledWith({
          by: ['genre'],
          where: { libraryEntries: { some: { userId: 'user-1' } } },
          _count: { _all: true },
        });
        expectAwarded('PICKY_READER');
      });

      it('9권이면 비중과 상관없이 부여하지 않는다', async () => {
        mockPrisma.book.groupBy.mockResolvedValue(groups({ [Genre.LITERATURE]: 9 }));

        await service.evaluate('user-1', ['PICKY_READER']);

        expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
      });

      it('가장 많은 장르가 OTHER면 그 장르는 치지 않는다', async () => {
        mockPrisma.book.groupBy.mockResolvedValue(
          groups({ [Genre.OTHER]: 8, [Genre.LITERATURE]: 2 }),
        );

        await service.evaluate('user-1', ['PICKY_READER']);

        expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
      });
    });

    it('social-butterfly: 팔로워 10명 이상이면 부여', async () => {
      mockPrisma.follow.count.mockResolvedValue(10);

      await service.evaluate('user-1', ['SOCIAL_BUTTERFLY']);

      expect(mockPrisma.follow.count).toHaveBeenCalledWith({ where: { followingId: 'user-1' } });
      expectAwarded('SOCIAL_BUTTERFLY');
    });

    it('explorer: 팔로잉 10명 이상이면 부여', async () => {
      mockPrisma.follow.count.mockResolvedValue(10);

      await service.evaluate('user-1', ['EXPLORER']);

      expect(mockPrisma.follow.count).toHaveBeenCalledWith({ where: { followerId: 'user-1' } });
      expectAwarded('EXPLORER');
    });

    it('like-fairy: 누른 좋아요 50개 이상이면 부여', async () => {
      mockPrisma.like.count.mockResolvedValue(50);

      await service.evaluate('user-1', ['LIKE_FAIRY']);

      expect(mockPrisma.like.count).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
      expectAwarded('LIKE_FAIRY');
    });

    it('loved-writer: 받은 좋아요 합계 50 이상이면 부여', async () => {
      mockPrisma.libraryEntry.aggregate.mockResolvedValue({ _sum: { likeCount: 50 } });

      await service.evaluate('user-1', ['LOVED_WRITER']);

      expect(mockPrisma.libraryEntry.aggregate).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        _sum: { likeCount: true },
      });
      expectAwarded('LOVED_WRITER');
    });

    it('loved-writer: 노트가 없어 합계가 null이면 부여하지 않는다', async () => {
      mockPrisma.libraryEntry.aggregate.mockResolvedValue({ _sum: { likeCount: null } });

      await service.evaluate('user-1', ['LOVED_WRITER']);

      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
    });

    it('collector: 다른 사람 노트를 20개 이상 저장하면 부여', async () => {
      mockPrisma.bookmark.count.mockResolvedValue(20);

      await service.evaluate('user-1', ['COLLECTOR']);

      expect(mockPrisma.bookmark.count).toHaveBeenCalledWith({
        where: { userId: 'user-1', entry: { userId: { not: 'user-1' } } },
      });
      expectAwarded('COLLECTOR');
    });

    it('keeper-pick: 내 노트가 다른 사람에게 20번 이상 저장되면 부여', async () => {
      mockPrisma.bookmark.count.mockResolvedValue(20);

      await service.evaluate('user-1', ['KEEPER_PICK']);

      expect(mockPrisma.bookmark.count).toHaveBeenCalledWith({
        where: { userId: { not: 'user-1' }, entry: { userId: 'user-1' } },
      });
      expectAwarded('KEEPER_PICK');
    });

    it('old-timer: 가입 후 1년이 지나면 부여', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        createdAt: new Date('2025-12-10T00:00:00.000Z'),
      });

      await service.evaluate('user-1', ['OLD_TIMER']);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: { createdAt: true },
      });
      expectAwarded('OLD_TIMER');
    });

    it('old-timer: 1년이 안 됐으면 부여하지 않는다', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        createdAt: new Date('2025-12-10T00:00:00.001Z'),
      });

      await service.evaluate('user-1', ['OLD_TIMER']);

      expect(mockPrisma.userBadge.createMany).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // findByUser
  // ─────────────────────────────────────────────
  describe('findByUser', () => {
    it('유저가 없으면 NotFoundException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findByUser('missing')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('가입 기간 뱃지를 판정한 뒤 획득 목록과 대표 뱃지를 반환한다', async () => {
      const earnedAt = new Date('2026-12-01T00:00:00.000Z');
      mockPrisma.user.findUnique
        .mockResolvedValueOnce({ selectedBadgeCode: 'FIRST_COMPLETE' })
        .mockResolvedValueOnce({ createdAt: new Date('2026-06-01T00:00:00.000Z') });
      mockPrisma.userBadge.findMany
        .mockResolvedValueOnce([]) // evaluate: 보유 여부
        .mockResolvedValueOnce([{ badgeCode: 'FIRST_COMPLETE', earnedAt }]);

      const result = await service.findByUser('user-1');

      expect(mockPrisma.user.findUnique).toHaveBeenNthCalledWith(1, {
        where: { id: 'user-1' },
        select: { selectedBadgeCode: true },
      });
      expect(mockPrisma.userBadge.findMany).toHaveBeenNthCalledWith(1, {
        where: { userId: 'user-1', badgeCode: { in: ['OLD_TIMER'] } },
        select: { badgeCode: true },
      });
      expect(mockPrisma.userBadge.findMany).toHaveBeenNthCalledWith(2, {
        where: { userId: 'user-1', badgeCode: { in: [...BADGE_CODES] } },
        orderBy: { earnedAt: 'asc' },
        select: { badgeCode: true, earnedAt: true },
      });
      expect(result).toEqual({
        earned: [{ badgeCode: 'FIRST_COMPLETE', earnedAt }],
        selectedBadgeCode: 'FIRST_COMPLETE',
      });
    });
  });

  // ─────────────────────────────────────────────
  // selectBadge
  // ─────────────────────────────────────────────
  describe('selectBadge', () => {
    it('획득한 뱃지면 대표 뱃지로 저장한다', async () => {
      mockPrisma.userBadge.findUnique.mockResolvedValue({ id: 'ub-1' });

      await service.selectBadge('user-1', 'FIRST_COMPLETE');

      expect(mockPrisma.userBadge.findUnique).toHaveBeenCalledWith({
        where: { userId_badgeCode: { userId: 'user-1', badgeCode: 'FIRST_COMPLETE' } },
      });
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { selectedBadgeCode: 'FIRST_COMPLETE' },
      });
    });

    it('획득하지 않은 뱃지면 BadRequestException(BADGE_NOT_EARNED)', async () => {
      mockPrisma.userBadge.findUnique.mockResolvedValue(null);

      const err = await service.selectBadge('user-1', 'BOOK_WORM').catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'BADGE_NOT_EARNED' });
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('null이면 확인 없이 대표 뱃지를 해제한다', async () => {
      await service.selectBadge('user-1', null);

      expect(mockPrisma.userBadge.findUnique).not.toHaveBeenCalled();
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { selectedBadgeCode: null },
      });
    });
  });
});
