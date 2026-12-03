import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

import { BookmarkController, BookmarkListController } from './bookmarks.controller';
import { BookmarksService } from './bookmarks.service';

const mockJwtAuthGuard = { canActivate: () => true };

type MockBookmarksService = { findMine: jest.Mock; add: jest.Mock; remove: jest.Mock };

describe('Bookmark controllers', () => {
  let bookmarkController: BookmarkController;
  let bookmarkListController: BookmarkListController;
  let mockBookmarksService: MockBookmarksService;

  beforeEach(async () => {
    mockBookmarksService = { findMine: jest.fn(), add: jest.fn(), remove: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookmarkController, BookmarkListController],
      providers: [{ provide: BookmarksService, useValue: mockBookmarksService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    bookmarkController = module.get<BookmarkController>(BookmarkController);
    bookmarkListController = module.get<BookmarkListController>(BookmarkListController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('요청 유저 id와 cursor, limit을 서비스에 전달', async () => {
    mockBookmarksService.findMine.mockResolvedValue({ items: [], nextCursor: null });

    const result = await bookmarkListController.findMine({ cursor: 'c', limit: 5 }, {
      user: { id: 'user-1' },
    } as unknown as Request);

    expect(mockBookmarksService.findMine).toHaveBeenCalledWith('user-1', 'c', 5);
    expect(result).toEqual({ items: [], nextCursor: null });
  });

  it.each(['add', 'remove'] as const)(
    '%s는 entryId와 요청 유저 id를 서비스에 전달',
    async (method) => {
      mockBookmarksService[method].mockResolvedValue(undefined);

      await bookmarkController[method]('entry-1', {
        user: { id: 'user-1' },
      } as unknown as Request);

      expect(mockBookmarksService[method]).toHaveBeenCalledWith('entry-1', 'user-1');
    },
  );
});
