import { INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { HealthController } from 'src/health/health.controller';
import { HealthService } from 'src/health/health.service';
import { PrismaService } from 'src/prisma/prisma.service';

// 배포 플랫폼이 보는 HTTP 상태 코드(200/503)와 응답 본문을 확인한다
describe('GET /health (e2e)', () => {
  let app: INestApplication<App>;
  const mockPrisma = { $queryRaw: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const moduleFixture = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await app.close();
  });

  it('DB가 정상이면 200', async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    await request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('DB 연결이 실패하면 503', async () => {
    mockPrisma.$queryRaw.mockRejectedValue(new Error('connection refused'));

    await request(app.getHttpServer()).get('/health').expect(503).expect({ status: 'error' });
  });
});
