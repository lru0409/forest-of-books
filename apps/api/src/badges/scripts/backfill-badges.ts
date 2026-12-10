// 모든 유저의 뱃지를 다시 판정해, 이미 조건을 만족했지만 아직 없는 뱃지를 부여한다
// 실행 시점
// - 뱃지 기능을 처음 배포한 직후 (환경별 마이그레이션 적용 후)
// - 판정 규칙이 바뀐 뒤 (뱃지 추가, 기준 완화): 기존 유저는 다음 행동 전까지 새 규칙으로 판정되지 않음
// 실행: pnpm --filter api build && pnpm --filter api badges:backfill (.env의 DATABASE_URL 대상)
import 'dotenv/config';

import { Logger, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';

import { BadgesService } from '../badges.service';
import { BADGE_CODES } from '../constants/badge-rules.constant';

@Module({
  imports: [PrismaModule],
  providers: [BadgesService],
})
class BackfillBadgesModule {}

async function main(): Promise<void> {
  const logger = new Logger('BackfillBadges');
  const app = await NestFactory.createApplicationContext(BackfillBadgesModule);
  const prisma = app.get(PrismaService);
  const badgesService = app.get(BadgesService);

  const users = await prisma.user.findMany({ select: { id: true }, orderBy: { createdAt: 'asc' } });
  logger.log(`${users.length}명 판정 시작`);

  for (const user of users) {
    await badgesService.evaluate(user.id, BADGE_CODES);
  }

  const awarded = await prisma.userBadge.count();
  logger.log(`판정 완료. 전체 부여된 뱃지 ${awarded}개`);
  await app.close();
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    new Logger('BackfillBadges').error(error instanceof Error ? error.stack : String(error));
    process.exit(1);
  });
