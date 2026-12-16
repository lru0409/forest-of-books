import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import type { User } from '@repo/db';
import { FollowService } from 'src/follow/follow.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { UsersService } from './users.service';

type MockPrismaService = {
  user: {
    findUnique: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
  libraryEntry: {
    updateMany: jest.Mock;
    deleteMany: jest.Mock;
  };
  entryView: {
    deleteMany: jest.Mock;
  };
  $transaction: jest.Mock;
};

type MockFollowService = {
  getCounts: jest.Mock;
  isFollowing: jest.Mock;
};

const createMockPrisma = (): MockPrismaService => ({
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn().mockReturnValue('delete-user-op'),
  },
  libraryEntry: {
    updateMany: jest.fn().mockReturnValue('decrement-like-counts-op'),
    deleteMany: jest.fn().mockReturnValue('delete-library-entries-op'),
  },
  entryView: {
    deleteMany: jest.fn().mockReturnValue('delete-entry-views-op'),
  },
  $transaction: jest.fn().mockResolvedValue([]),
});

const createMockFollowService = (): MockFollowService => ({
  getCounts: jest.fn().mockResolvedValue({ followerCount: 0, followingCount: 0 }),
  isFollowing: jest.fn().mockResolvedValue(false),
});

const user: User = {
  id: 'user-1',
  email: 'user@example.com',
  password: 'hashed',
  nickname: 'tester',
  bio: '안녕하세요',
  profileImage: 'https://image.example.com/profile.png',
  naverId: null,
  kakaoId: null,
  googleId: null,
  preferredGenres: ['LITERATURE'],
  selectedBadgeCode: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-02'),
};

describe('UsersService', () => {
  let service: UsersService;
  let mockPrisma: MockPrismaService;
  let mockFollowService: MockFollowService;

  beforeEach(async () => {
    mockPrisma = createMockPrisma();
    mockFollowService = createMockFollowService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: FollowService, useValue: mockFollowService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─────────────────────────────────────────────
  // getMe
  // ─────────────────────────────────────────────
  describe('getMe', () => {
    it('password를 제외하고 팔로우 카운트와 함께 반환', async () => {
      mockFollowService.getCounts.mockResolvedValue({ followerCount: 2, followingCount: 4 });

      const result = await service.getMe(user);

      expect(result).toEqual({
        id: 'user-1',
        email: 'user@example.com',
        nickname: 'tester',
        bio: '안녕하세요',
        profileImage: user.profileImage,
        naverId: null,
        kakaoId: null,
        googleId: null,
        preferredGenres: ['LITERATURE'],
        selectedBadgeCode: null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        hasPassword: true,
        followerCount: 2,
        followingCount: 4,
      });
      expect(mockFollowService.getCounts).toHaveBeenCalledWith('user-1');
    });

    it('password가 없는 소셜 유저는 hasPassword false', async () => {
      const result = await service.getMe({ ...user, password: null });

      expect(result.hasPassword).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // findProfileById
  // ─────────────────────────────────────────────
  describe('findProfileById', () => {
    it('유저가 없으면 NotFoundException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findProfileById('missing')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('공개 프로필 필드와 팔로우 정보를 매핑해서 반환', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...user, selectedBadgeCode: 'CRITIC' });
      mockFollowService.getCounts.mockResolvedValue({ followerCount: 3, followingCount: 5 });
      mockFollowService.isFollowing.mockResolvedValue(true);

      const result = await service.findProfileById('user-1', 'viewer-1');

      expect(result).toEqual({
        id: 'user-1',
        nickname: 'tester',
        bio: '안녕하세요',
        profileImage: user.profileImage,
        selectedBadgeCode: 'CRITIC',
        preferredGenres: ['LITERATURE'],
        createdAt: user.createdAt,
        followerCount: 3,
        followingCount: 5,
        isFollowing: true,
      });
      expect(mockFollowService.isFollowing).toHaveBeenCalledWith('viewer-1', 'user-1');
    });

    it('viewer가 없으면 isFollowing 조회 없이 false 반환', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findProfileById('user-1');

      expect(result.isFollowing).toBe(false);
      expect(mockFollowService.isFollowing).not.toHaveBeenCalled();
    });

    it('본인 프로필이면 isFollowing 조회 없이 false 반환', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findProfileById('user-1', 'user-1');

      expect(result.isFollowing).toBe(false);
      expect(mockFollowService.isFollowing).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // updateMyProfile
  // ─────────────────────────────────────────────
  describe('updateMyProfile', () => {
    it('닉네임을 변경하지 않으면 중복 체크 없이 update', async () => {
      mockPrisma.user.update.mockResolvedValue(user);

      await service.updateMyProfile('user-1', { bio: '새 소개' });

      expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { bio: '새 소개' },
      });
    });

    it('다른 유저가 이미 쓰는 닉네임이면 ConflictException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...user, id: 'user-2' });

      await expect(service.updateMyProfile('user-1', { nickname: 'taken' })).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('본인의 기존 닉네임과 동일하면 통과', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(user);
      mockPrisma.user.update.mockResolvedValue(user);

      await service.updateMyProfile('user-1', { nickname: 'tester' });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { nickname: 'tester' },
      });
    });

    it('넘긴 필드만 골라서 update', async () => {
      mockPrisma.user.update.mockResolvedValue(user);

      await service.updateMyProfile('user-1', {
        bio: '새 소개',
        preferredGenres: ['HISTORY'],
      });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { bio: '새 소개', preferredGenres: ['HISTORY'] },
      });
    });
  });

  // ─────────────────────────────────────────────
  // changePassword
  // ─────────────────────────────────────────────
  describe('changePassword', () => {
    const currentPassword = 'Current1!';
    const newPassword = 'Newpass1!';
    let userWithPassword: User;

    beforeAll(async () => {
      userWithPassword = { ...user, password: await bcrypt.hash(currentPassword, 10) };
    });

    it('비밀번호가 없는 소셜 유저면 BadRequestException (PASSWORD_NOT_SET)', async () => {
      const err = await service
        .changePassword({ ...user, password: null }, { currentPassword, newPassword })
        .catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'PASSWORD_NOT_SET' });
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('현재 비밀번호가 틀리면 BadRequestException (INVALID_CURRENT_PASSWORD)', async () => {
      const err = await service
        .changePassword(userWithPassword, { currentPassword: 'Wrong1!pw', newPassword })
        .catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'INVALID_CURRENT_PASSWORD' });
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('새 비밀번호가 현재와 같으면 BadRequestException (SAME_AS_CURRENT_PASSWORD)', async () => {
      const err = await service
        .changePassword(userWithPassword, { currentPassword, newPassword: currentPassword })
        .catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'SAME_AS_CURRENT_PASSWORD' });
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('성공하면 새 비밀번호를 해시해서 저장', async () => {
      mockPrisma.user.update.mockResolvedValue(userWithPassword);

      await service.changePassword(userWithPassword, { currentPassword, newPassword });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { password: expect.any(String) },
      });
      const savedHash: string = mockPrisma.user.update.mock.calls[0][0].data.password;
      expect(savedHash).not.toBe(newPassword);
      await expect(bcrypt.compare(newPassword, savedHash)).resolves.toBe(true);
    });
  });

  // ─────────────────────────────────────────────
  // deleteMe
  // ─────────────────────────────────────────────
  describe('deleteMe', () => {
    const password = 'Current1!';
    let userWithPassword: User;

    beforeAll(async () => {
      userWithPassword = { ...user, password: await bcrypt.hash(password, 10) };
    });

    // 좋아요는 유저 삭제 때 cascade로 지워지므로, 그 전에 좋아요를 누른 노트의 likeCount를 1씩 줄인다
    const expectAccountDeleted = () => {
      expect(mockPrisma.libraryEntry.updateMany).toHaveBeenCalledWith({
        where: { likes: { some: { userId: 'user-1' } } },
        data: { likeCount: { decrement: 1 } },
      });
      expect(mockPrisma.entryView.deleteMany).toHaveBeenCalledWith({
        where: { viewerKey: 'user:user-1' },
      });
      expect(mockPrisma.libraryEntry.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
      });
      expect(mockPrisma.user.delete).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(mockPrisma.$transaction).toHaveBeenCalledWith([
        'decrement-like-counts-op',
        'delete-entry-views-op',
        'delete-library-entries-op',
        'delete-user-op',
      ]);
    };

    const expectNothingDeleted = () => {
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
      expect(mockPrisma.libraryEntry.updateMany).not.toHaveBeenCalled();
      expect(mockPrisma.entryView.deleteMany).not.toHaveBeenCalled();
      expect(mockPrisma.libraryEntry.deleteMany).not.toHaveBeenCalled();
      expect(mockPrisma.user.delete).not.toHaveBeenCalled();
    };

    it('비밀번호 계정은 비밀번호가 맞으면 좋아요 수 보정, 조회 기록·서재 기록·유저 삭제를 한 트랜잭션으로 처리', async () => {
      await service.deleteMe(userWithPassword, { password });

      expectAccountDeleted();
    });

    it('비밀번호 계정은 비밀번호가 틀리면 BadRequestException (INVALID_CURRENT_PASSWORD)', async () => {
      const err = await service
        .deleteMe(userWithPassword, { password: 'Wrong1!pw' })
        .catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'INVALID_CURRENT_PASSWORD' });
      expectNothingDeleted();
    });

    it('비밀번호 계정은 비밀번호를 안 보내면 BadRequestException (INVALID_CURRENT_PASSWORD)', async () => {
      const err = await service.deleteMe(userWithPassword, { nickname: 'tester' }).catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'INVALID_CURRENT_PASSWORD' });
      expectNothingDeleted();
    });

    it('소셜 계정은 닉네임이 맞으면 좋아요 수 보정, 조회 기록·서재 기록·유저 삭제를 한 트랜잭션으로 처리', async () => {
      await service.deleteMe({ ...user, password: null }, { nickname: 'tester' });

      expectAccountDeleted();
    });

    it('소셜 계정은 닉네임이 다르면 BadRequestException (NICKNAME_CONFIRM_MISMATCH)', async () => {
      const err = await service
        .deleteMe({ ...user, password: null }, { nickname: 'other' })
        .catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'NICKNAME_CONFIRM_MISMATCH' });
      expectNothingDeleted();
    });

    it('소셜 계정은 닉네임을 안 보내면 BadRequestException (NICKNAME_CONFIRM_MISMATCH)', async () => {
      const err = await service.deleteMe({ ...user, password: null }, {}).catch((e) => e);

      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'NICKNAME_CONFIRM_MISMATCH' });
      expectNothingDeleted();
    });
  });
});
