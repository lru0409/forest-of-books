import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';

import { BADGE_CODES, BADGE_RULES, type BadgeCode } from './constants/badge-rules.constant';
import { UserBadgesResponseDto } from './dto';

@Injectable()
export class BadgesService {
  private readonly logger = new Logger(BadgesService.name);

  constructor(private readonly prisma: PrismaService) {}

  // 뱃지 판정 실패 시 에러를 로그로만 남긴다
  async evaluateSafely(userId: string, badgeCodes: readonly BadgeCode[]): Promise<void> {
    try {
      await this.evaluate(userId, badgeCodes);
    } catch (error) {
      this.logger.error(
        `뱃지 판정 실패 (userId=${userId}, badgeCodes=${badgeCodes.join(',')})`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  // 아직 없는 뱃지만 조건을 검사해 부여한다. 한 번 얻은 뱃지는 조건이 깨져도 유지된다.
  async evaluate(userId: string, badgeCodes: readonly BadgeCode[]): Promise<void> {
    const owned = await this.prisma.userBadge.findMany({
      where: { userId, badgeCode: { in: [...badgeCodes] } },
      select: { badgeCode: true },
    });
    const ownedCodes = new Set(owned.map((badge) => badge.badgeCode));
    const pending = badgeCodes.filter((code) => !ownedCodes.has(code));
    if (pending.length === 0) return;

    const now = new Date();
    const results = await Promise.all(
      pending.map((code) => BADGE_RULES[code](this.prisma, userId, now)),
    );
    const earned = pending.filter((_, index) => results[index]);
    if (earned.length === 0) return;

    await this.prisma.userBadge.createMany({
      data: earned.map((badgeCode) => ({ userId, badgeCode })),
      skipDuplicates: true,
    });
  }

  async findByUser(userId: string): Promise<UserBadgesResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { selectedBadgeCode: true },
    });
    if (!user) throw new NotFoundException('유저를 찾을 수 없습니다.');

    // 가입 기간 뱃지는 계기가 되는 행동이 없어 조회할 때 판정한다
    await this.evaluate(userId, ['OLD_TIMER']);

    const earned = await this.prisma.userBadge.findMany({
      where: { userId, badgeCode: { in: [...BADGE_CODES] } },
      orderBy: { earnedAt: 'asc' },
      select: { badgeCode: true, earnedAt: true },
    });

    return { earned, selectedBadgeCode: user.selectedBadgeCode };
  }

  async selectBadge(userId: string, badgeCode: string | null): Promise<void> {
    if (badgeCode !== null) {
      const owned = await this.prisma.userBadge.findUnique({
        where: { userId_badgeCode: { userId, badgeCode } },
      });
      if (!owned) {
        throw new BadRequestException({
          errorCode: 'BADGE_NOT_EARNED',
          message: '획득하지 않은 뱃지입니다.',
        });
      }
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { selectedBadgeCode: badgeCode },
    });
  }
}
