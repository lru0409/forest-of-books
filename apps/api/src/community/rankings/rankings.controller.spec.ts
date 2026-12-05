import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

import { RankingsController } from './rankings.controller';
import { RankingsService } from './rankings.service';

const mockJwtAuthGuard = { canActivate: () => true };

type MockRankingsService = { getPopularBooks: jest.Mock; getPopularUsers: jest.Mock };

const requestWithUser = (userId?: string): Request =>
  ({ user: userId ? { id: userId } : undefined }) as unknown as Request;

describe('RankingsController', () => {
  let controller: RankingsController;
  let mockRankingsService: MockRankingsService;

  beforeEach(async () => {
    mockRankingsService = { getPopularBooks: jest.fn(), getPopularUsers: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RankingsController],
      providers: [{ provide: RankingsService, useValue: mockRankingsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<RankingsController>(RankingsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('getPopularBooks는 limit을 서비스에 전달', async () => {
    mockRankingsService.getPopularBooks.mockResolvedValue([]);

    await controller.getPopularBooks({ limit: 3 });

    expect(mockRankingsService.getPopularBooks).toHaveBeenCalledWith(3);
  });

  it('getPopularUsers는 조회자 id와 limit을 서비스에 전달', async () => {
    mockRankingsService.getPopularUsers.mockResolvedValue([]);

    await controller.getPopularUsers({ limit: 3 }, requestWithUser('user-1'));

    expect(mockRankingsService.getPopularUsers).toHaveBeenCalledWith('user-1', 3);
  });

  it('getPopularUsers는 비로그인이면 viewerId가 undefined', async () => {
    mockRankingsService.getPopularUsers.mockResolvedValue([]);

    await controller.getPopularUsers({}, requestWithUser());

    expect(mockRankingsService.getPopularUsers).toHaveBeenCalledWith(undefined, undefined);
  });
});
