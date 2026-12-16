import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';

import type { HealthResponseDto } from './dto';

const DB_CHECK_TIMEOUT_MS = 3_000;

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  // DB에 간단한 쿼리를 보내 연결을 확인한다. 실패하거나 응답이 늦으면 503
  async check(): Promise<HealthResponseDto> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error(`timed out after ${DB_CHECK_TIMEOUT_MS}ms`)),
        DB_CHECK_TIMEOUT_MS,
      );
    });

    try {
      await Promise.race([this.prisma.$queryRaw`SELECT 1`, timeout]);
      return { status: 'ok' };
    } catch (error) {
      this.logger.error('DB health check failed', error instanceof Error ? error.stack : error);
      const body: HealthResponseDto = { status: 'error' };
      throw new ServiceUnavailableException(body);
    } finally {
      clearTimeout(timer);
    }
  }
}
