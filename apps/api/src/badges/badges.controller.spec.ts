import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

import { BadgesController } from './badges.controller';
import { BadgesService } from './badges.service';

const mockJwtAuthGuard = { canActivate: () => true };

type MockBadgesService = {
  findByUser: jest.Mock;
  selectBadge: jest.Mock;
};

const createMockBadgesService = (): MockBadgesService => ({
  findByUser: jest.fn(),
  selectBadge: jest.fn(),
});

const requestWithUser = (userId: string): Request =>
  ({ user: { id: userId } }) as unknown as Request;

describe('BadgesController', () => {
  let controller: BadgesController;
  let mockBadgesService: MockBadgesService;

  beforeEach(async () => {
    mockBadgesService = createMockBadgesService();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BadgesController],
      providers: [{ provide: BadgesService, useValue: mockBadgesService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<BadgesController>(BadgesController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByUser', () => {
    it('파라미터 유저의 뱃지 조회 결과를 그대로 반환', async () => {
      const response = { earned: [], selectedBadgeCode: null };
      mockBadgesService.findByUser.mockResolvedValue(response);

      const result = await controller.findByUser('user-2');

      expect(mockBadgesService.findByUser).toHaveBeenCalledWith('user-2');
      expect(result).toBe(response);
    });
  });

  describe('selectBadge', () => {
    it('요청 유저와 뱃지 코드를 전달', async () => {
      mockBadgesService.selectBadge.mockResolvedValue(undefined);

      await controller.selectBadge(requestWithUser('user-1'), { badgeCode: 'FIRST_COMPLETE' });

      expect(mockBadgesService.selectBadge).toHaveBeenCalledWith('user-1', 'FIRST_COMPLETE');
    });
  });
});
