import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { PrismaService } from 'src/prisma/prisma.service';

import { HealthService } from './health.service';

type MockPrismaService = {
  $queryRaw: jest.Mock;
};

describe('HealthService', () => {
  let service: HealthService;
  let mockPrisma: MockPrismaService;
  let loggerError: jest.SpyInstance;

  beforeEach(async () => {
    mockPrisma = { $queryRaw: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [HealthService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get(HealthService);
    loggerError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.useRealTimers();
    loggerError.mockRestore();
  });

  it('DB가 응답하면 ok를 반환', async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    await expect(service.check()).resolves.toEqual({ status: 'ok' });
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
    expect(loggerError).not.toHaveBeenCalled();
  });

  it('DB 조회가 실패하면 ServiceUnavailableException', async () => {
    mockPrisma.$queryRaw.mockRejectedValue(new Error('connection refused'));

    const err = await service.check().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ServiceUnavailableException);
    expect((err as ServiceUnavailableException).getResponse()).toEqual({ status: 'error' });
    expect(loggerError).toHaveBeenCalledTimes(1);
  });

  it('DB가 3초 안에 응답하지 않으면 ServiceUnavailableException', async () => {
    jest.useFakeTimers();
    mockPrisma.$queryRaw.mockReturnValue(new Promise(() => {}));

    const result = service.check().catch((e: unknown) => e);
    await jest.advanceTimersByTimeAsync(3_000);

    const err = await result;
    expect(err).toBeInstanceOf(ServiceUnavailableException);
    expect((err as ServiceUnavailableException).getResponse()).toEqual({ status: 'error' });
    expect(loggerError).toHaveBeenCalledTimes(1);
  });
});
