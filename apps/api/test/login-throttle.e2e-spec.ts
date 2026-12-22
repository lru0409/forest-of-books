import { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types';

import { AuthController } from 'src/auth/auth.controller';
import { AuthService } from 'src/auth/auth.service';
import { EmailVerificationService } from 'src/auth/email-verification.service';
import { RATE_LIMITS } from 'src/common/rate-limit';

// 로그인 엔드포인트의 엄격한 요청 제한(@Throttle)이 실제 HTTP 요청에서 429로 막히는지 확인한다.
describe('POST /auth/login throttling (e2e)', () => {
  let app: INestApplication<App>;
  const mockAuthService = {
    login: jest.fn().mockResolvedValue('token'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleFixture = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }])],
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: EmailVerificationService, useValue: {} },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it(`같은 IP에서 1분에 ${RATE_LIMITS.login.limit}번을 넘기면 429`, async () => {
    const body = { email: 'test@example.com', password: 'password' };
    for (let i = 0; i < RATE_LIMITS.login.limit; i += 1) {
      await request(app.getHttpServer()).post('/auth/login').send(body).expect(201);
    }

    await request(app.getHttpServer()).post('/auth/login').send(body).expect(429);
    expect(mockAuthService.login).toHaveBeenCalledTimes(RATE_LIMITS.login.limit);
  });
});
