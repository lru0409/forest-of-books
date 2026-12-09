import { Genre, ReadingStatus, type Prisma } from '@repo/db';

import type { PrismaService } from 'src/prisma/prisma.service';

type BadgeRule = (prisma: PrismaService, userId: string, now: Date) => Promise<boolean>;

// 한줄평·노트는 빈 문자열로 저장될 수 있어서, null과 ''을 모두 '작성 안 함'으로 본다
const nonEmptyText = { not: null, notIn: [''] } satisfies Prisma.StringNullableFilter;

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export const BADGE_RULES = {
  // 첫 완독: 완독 1권 이상
  FIRST_COMPLETE: async (prisma, userId) =>
    (await prisma.libraryEntry.count({
      where: { userId, status: ReadingStatus.COMPLETED },
    })) >= 1,

  // 완독왕: 완독 30권 이상
  COMPLETIONIST: async (prisma, userId) =>
    (await prisma.libraryEntry.count({
      where: { userId, status: ReadingStatus.COMPLETED },
    })) >= 30,

  // 다독가: 등록 15권 이상
  AVID_READER: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId } })) >= 15,

  // 책벌레: 등록 30권 이상
  BOOK_WORM: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId } })) >= 30,

  // 리뷰어: 한줄평 10개 이상
  REVIEWER: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId, comment: nonEmptyText } })) >= 10,

  // 평론가: 별점과 한줄평을 모두 남긴 노트 20개 이상
  CRITIC: async (prisma, userId) =>
    (await prisma.libraryEntry.count({
      where: { userId, rating: { not: null }, comment: nonEmptyText },
    })) >= 20,

  // 혹평가: 별점 2점 이하 5회 이상
  HARSH_CRITIC: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId, rating: { lte: 2 } } })) >= 5,

  // 기록가: 노트 본문 작성 10개 이상
  NOTE_KEEPER: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId, note: nonEmptyText } })) >= 10,

  // 첫 발자국: 공개 노트 1개 이상
  FIRST_PUBLIC: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId, isPublic: true } })) >= 1,

  // 잡식독서가: OTHER를 뺀 서로 다른 장르 6개 이상 등록
  OMNIVORE_READER: async (prisma, userId) => {
    const genres = await prisma.book.groupBy({
      by: ['genre'],
      where: { genre: { not: Genre.OTHER }, libraryEntries: { some: { userId } } },
    });
    return genres.length >= 6;
  },

  // 편식가: 10권 이상 등록했고, 가장 많이 등록한 장르(OTHER 제외)가 전체의 70% 이상
  PICKY_READER: async (prisma, userId) => {
    const groups = await prisma.book.groupBy({
      by: ['genre'],
      where: { libraryEntries: { some: { userId } } },
      _count: { _all: true },
    });
    const total = groups.reduce((sum, group) => sum + group._count._all, 0);
    if (total < 10) return false;
    const top = Math.max(
      0,
      ...groups.filter((group) => group.genre !== Genre.OTHER).map((group) => group._count._all),
    );
    return top / total >= 0.7;
  },

  // 인싸: 팔로워 10명 이상
  SOCIAL_BUTTERFLY: async (prisma, userId) =>
    (await prisma.follow.count({ where: { followingId: userId } })) >= 10,

  // 탐험가: 팔로잉 10명 이상
  EXPLORER: async (prisma, userId) =>
    (await prisma.follow.count({ where: { followerId: userId } })) >= 10,

  // 좋아요 요정: 누른 좋아요 50개 이상
  LIKE_FAIRY: async (prisma, userId) => (await prisma.like.count({ where: { userId } })) >= 50,

  // 사랑받는 기록: 내 노트가 받은 좋아요 합계 50 이상
  LOVED_WRITER: async (prisma, userId) => {
    const result = await prisma.libraryEntry.aggregate({
      where: { userId },
      _sum: { likeCount: true },
    });
    return (result._sum.likeCount ?? 0) >= 50;
  },

  // 화제의 노트: 조회수 100 이상인 노트 1개 이상
  HOT_NOTE: async (prisma, userId) =>
    (await prisma.libraryEntry.count({ where: { userId, viewCount: { gte: 100 } } })) >= 1,

  // 수집가: 다른 사람 노트 20개 이상 저장
  COLLECTOR: async (prisma, userId) =>
    (await prisma.bookmark.count({ where: { userId, entry: { userId: { not: userId } } } })) >= 20,

  // 소장각: 내 노트가 다른 사람에게 저장된 횟수 합계 20 이상
  KEEPER_PICK: async (prisma, userId) =>
    (await prisma.bookmark.count({ where: { userId: { not: userId }, entry: { userId } } })) >= 20,

  // 터줏대감: 가입 1년 경과
  OLD_TIMER: async (prisma, userId, now) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    });
    return user !== null && now.getTime() - user.createdAt.getTime() >= ONE_YEAR_MS;
  },
} satisfies Record<string, BadgeRule>;

export type BadgeCode = keyof typeof BADGE_RULES;

export const BADGE_CODES = Object.keys(BADGE_RULES) as BadgeCode[];
