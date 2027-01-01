import {
  BadRequestException,
  ConflictException,
  GoneException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import {
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  SIGNUP_TIME_LIMIT_MS,
  SMTP_TIMEOUT_MS,
} from './constants/auth.constant';
import { EmailVerificationService } from './email-verification.service';
import { PrismaService } from 'src/prisma/prisma.service';

// nodemailer는 sendCodeEmail 내부에서 직접 생성되므로 DI로 주입 불가, 모듈 전체를 mock
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({}),
  }),
}));

// 요청 ID는 추측할 수 없어야 하므로 cuid 기본값 대신 UUID를 직접 넣는다
const UUID_MATCHER = expect.stringMatching(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);

// 테스트에서 반복 사용할 기본 인증 코드 객체
const makeCode = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  email: 'test@example.com',
  codeHash: '',
  attemptCount: 0,
  expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10분 후 (유효)
  verifiedAt: null,
  createdAt: new Date(),
  ...overrides,
});

// PrismaService mock 타입: 각 메서드가 jest.Mock임을 명시
type MockPrismaService = {
  user: { findUnique: jest.Mock };
  emailVerificationCode: {
    findFirst: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
  };
};

const createMockPrisma = (): MockPrismaService => ({
  user: { findUnique: jest.fn() },
  emailVerificationCode: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
});

describe('EmailVerificationService', () => {
  let service: EmailVerificationService;
  let mockPrisma: MockPrismaService;

  beforeEach(async () => {
    mockPrisma = createMockPrisma();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailVerificationService,
        { provide: PrismaService, useValue: mockPrisma },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                API_SMTP_HOST: 'smtp.test.com',
                API_SMTP_PORT: '587',
                API_SMTP_USER: 'user@test.com',
                API_SMTP_PASS: 'password',
                API_EMAIL_FROM: 'noreply@test.com',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<EmailVerificationService>(EmailVerificationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─────────────────────────────────────────────
  // sendSignupCode
  // ─────────────────────────────────────────────
  describe('sendSignupCode', () => {
    it('이미 가입된 이메일이면 ConflictException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: '1' });

      await expect(service.sendSignupCode('test@example.com')).rejects.toThrow(ConflictException);

      expect(mockPrisma.emailVerificationCode.create).not.toHaveBeenCalled();
    });

    it('정상 케이스: 같은 이메일의 다른 기록은 두고 새 코드 생성 → 이메일 발송 → 요청 ID 반환', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode({ id: 'request-1' }));

      await expect(service.sendSignupCode('test@example.com')).resolves.toBe('request-1');

      expect(mockPrisma.emailVerificationCode.deleteMany).not.toHaveBeenCalled();
      expect(mockPrisma.emailVerificationCode.create).toHaveBeenCalledWith({
        data: {
          id: UUID_MATCHER,
          email: 'test@example.com',
          codeHash: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
    });

    it('같은 이메일로 재발송 대기 시간 안에 요청하면 429 + EMAIL_SEND_COOLDOWN', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({
          createdAt: new Date(Date.now() - EMAIL_VERIFICATION_RESEND_COOLDOWN_MS + 5_000),
        }),
      );

      const err = await service.sendSignupCode('test@example.com').catch((e) => e);
      expect(err).toBeInstanceOf(HttpException);
      expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_SEND_COOLDOWN' });
      expect(mockPrisma.emailVerificationCode.findFirst).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrisma.emailVerificationCode.deleteMany).not.toHaveBeenCalled();
      expect(mockPrisma.emailVerificationCode.create).not.toHaveBeenCalled();
    });

    it('재발송 대기 시간이 지났으면 새 코드 발송', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({
          createdAt: new Date(Date.now() - EMAIL_VERIFICATION_RESEND_COOLDOWN_MS - 1_000),
        }),
      );
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode());

      await service.sendSignupCode('test@example.com');

      expect(mockPrisma.emailVerificationCode.create).toHaveBeenCalledWith({
        data: {
          id: UUID_MATCHER,
          email: 'test@example.com',
          codeHash: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
    });

    it('이메일 대소문자·공백 정규화 후 조회', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode());

      await service.sendSignupCode('  TEST@Example.COM  ');

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('SMTP config 미설정 시 InternalServerErrorException', async () => {
      const missingConfigModule = await Test.createTestingModule({
        providers: [
          EmailVerificationService,
          { provide: PrismaService, useValue: mockPrisma },
          {
            provide: ConfigService,
            useValue: { get: jest.fn().mockReturnValue(undefined) },
          },
        ],
      }).compile();
      const serviceWithMissingConfig =
        missingConfigModule.get<EmailVerificationService>(EmailVerificationService);

      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode({ id: 99 }));

      await expect(serviceWithMissingConfig.sendSignupCode('test@example.com')).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('이메일 발송 실패 시 생성한 코드 삭제 후 InternalServerErrorException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode({ id: 42 }));

      const nodemailer = jest.requireMock('nodemailer');
      nodemailer.createTransport.mockReturnValueOnce({
        sendMail: jest.fn().mockRejectedValue(new Error('SMTP error')),
      });

      await expect(service.sendSignupCode('test@example.com')).rejects.toThrow(
        InternalServerErrorException,
      );

      expect(mockPrisma.emailVerificationCode.delete).toHaveBeenCalledWith({
        where: { id: 42 },
      });
    });
  });

  // ─────────────────────────────────────────────
  // sendPasswordResetCode
  // ─────────────────────────────────────────────
  describe('sendPasswordResetCode', () => {
    it('가입되지 않은 이메일이면 NotFoundException (EMAIL_NOT_REGISTERED)', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      const err = await service.sendPasswordResetCode('test@example.com').catch((e) => e);
      expect(err).toBeInstanceOf(NotFoundException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_NOT_REGISTERED' });
      expect(mockPrisma.emailVerificationCode.create).not.toHaveBeenCalled();
    });

    it('정상 케이스: 이메일 정규화 후 새 코드 생성 + 재설정 메일 발송', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      mockPrisma.emailVerificationCode.create.mockResolvedValue(makeCode({ id: 'request-1' }));
      const sendMail = jest.fn().mockResolvedValue({});
      jest.requireMock('nodemailer').createTransport.mockReturnValueOnce({ sendMail });

      await expect(service.sendPasswordResetCode('  TEST@Example.COM  ')).resolves.toBe(
        'request-1',
      );

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(mockPrisma.emailVerificationCode.create).toHaveBeenCalledWith({
        data: {
          id: UUID_MATCHER,
          email: 'test@example.com',
          codeHash: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
      expect(jest.requireMock('nodemailer').createTransport).toHaveBeenCalledWith({
        host: 'smtp.test.com',
        port: 587,
        secure: false,
        auth: { user: 'user@test.com', pass: 'password' },
        dnsTimeout: SMTP_TIMEOUT_MS,
        connectionTimeout: SMTP_TIMEOUT_MS,
        greetingTimeout: SMTP_TIMEOUT_MS,
        socketTimeout: SMTP_TIMEOUT_MS,
      });
      expect(sendMail.mock.calls[0][0].to).toBe('test@example.com');
      expect(sendMail.mock.calls[0][0].subject).toBe('책의 숲 - 비밀번호 재설정 코드');
    });

    it('재발송 대기 시간 안에 요청하면 429 + EMAIL_SEND_COOLDOWN', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(makeCode());

      const err = await service.sendPasswordResetCode('test@example.com').catch((e) => e);
      expect(err).toBeInstanceOf(HttpException);
      expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_SEND_COOLDOWN' });
      expect(mockPrisma.emailVerificationCode.create).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // validateCode
  // ─────────────────────────────────────────────
  describe('validateCode', () => {
    it('코드 일치 시 인증 표시 없이 레코드 반환', async () => {
      const code = makeCode({ codeHash: await bcrypt.hash('123456', 10) });
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(code);

      await expect(
        service.validateCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '123456',
        }),
      ).resolves.toEqual(code);
      // 이메일만 아는 사람이 다른 사람의 기록에 오답을 쌓지 못하도록 요청 ID로 찾는다
      expect(mockPrisma.emailVerificationCode.findFirst).toHaveBeenCalledWith({
        where: { id: 'request-1', email: 'test@example.com', verifiedAt: null },
      });
      expect(mockPrisma.emailVerificationCode.update).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // verifySignupCode
  // ─────────────────────────────────────────────
  describe('verifySignupCode', () => {
    it('미소비·미인증 코드가 없으면 BadRequestException (EMAIL_VERIFICATION_CODE_NOT_FOUND)', async () => {
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(null);

      const err = await service
        .verifySignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '123456',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_VERIFICATION_CODE_NOT_FOUND' });
    });

    it('만료된 코드면 GoneException (EMAIL_VERIFICATION_CODE_EXPIRED) + 해당 코드 삭제', async () => {
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({ expiresAt: new Date(Date.now() - 1000) }),
      );

      const err = await service
        .verifySignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '123456',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(GoneException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_VERIFICATION_CODE_EXPIRED' });

      expect(mockPrisma.emailVerificationCode.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('코드 불일치 시 BadRequestException (EMAIL_VERIFICATION_CODE_MISMATCH) + attemptCount 1 증가', async () => {
      const hashedCode = await bcrypt.hash('123456', 10);
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({ codeHash: hashedCode, attemptCount: 2 }),
      );

      const err = await service
        .verifySignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '000000',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_VERIFICATION_CODE_MISMATCH' });

      expect(mockPrisma.emailVerificationCode.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { attemptCount: 3 },
      });
    });

    it('5회 시도 도달 시 코드 삭제', async () => {
      const hashedCode = await bcrypt.hash('123456', 10);
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({ codeHash: hashedCode, attemptCount: 4 }),
      );

      await expect(
        service.verifySignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '000000',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.emailVerificationCode.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('코드 일치 시 verifiedAt 설정', async () => {
      const validCode = '123456';
      const hashedCode = await bcrypt.hash(validCode, 10);
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({ codeHash: hashedCode }),
      );

      await service.verifySignupCode({
        email: 'test@example.com',
        verificationId: 'request-1',
        code: validCode,
      });

      expect(mockPrisma.emailVerificationCode.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { verifiedAt: expect.any(Date) },
      });
    });
  });

  // ─────────────────────────────────────────────
  // cleanupExpiredCodes
  // ─────────────────────────────────────────────
  describe('cleanupExpiredCodes', () => {
    it('만료된 미인증 코드 + 가입 제한 시간이 지난 인증 코드 삭제', async () => {
      await service.cleanupExpiredCodes();

      expect(mockPrisma.emailVerificationCode.deleteMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { verifiedAt: null, expiresAt: { lt: expect.any(Date) } },
            { verifiedAt: { not: null, lt: expect.any(Date) } },
          ],
        },
      });
    });
  });

  // ─────────────────────────────────────────────
  // validateVerifiedSignupCode
  // ─────────────────────────────────────────────
  describe('validateVerifiedSignupCode', () => {
    const now = new Date('2026-01-02T00:00:00.000Z');

    beforeEach(() => {
      jest.useFakeTimers({ now, doNotFake: ['nextTick', 'setImmediate'] });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('인증 유효 시간이 지나지 않은 코드와 일치하면 통과', async () => {
      const code = makeCode({
        codeHash: await bcrypt.hash('123456', 10),
        verifiedAt: now,
        expiresAt: new Date(now.getTime() - 1000), // 입력 제한 시간(10분)은 인증 후에는 무관
      });
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(code);

      await expect(
        service.validateVerifiedSignupCode({
          email: '  Test@Example.COM ',
          verificationId: 'request-1',
          code: '123456',
        }),
      ).resolves.toBeUndefined();
      expect(mockPrisma.emailVerificationCode.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'request-1',
          email: 'test@example.com',
          verifiedAt: { gt: new Date(now.getTime() - SIGNUP_TIME_LIMIT_MS) },
        },
      });
    });

    it('미인증·만료·이미 사용한 코드라 레코드가 없으면 BadRequestException (EMAIL_NOT_VERIFIED)', async () => {
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(null);

      const err = await service
        .validateVerifiedSignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '123456',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_NOT_VERIFIED' });
    });

    it('코드 불일치 시 BadRequestException (EMAIL_VERIFICATION_CODE_MISMATCH) + attemptCount 1 증가', async () => {
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({ codeHash: await bcrypt.hash('123456', 10), verifiedAt: now }),
      );

      const err = await service
        .validateVerifiedSignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '000000',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.response).toMatchObject({ errorCode: 'EMAIL_VERIFICATION_CODE_MISMATCH' });
      expect(mockPrisma.emailVerificationCode.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { attemptCount: 1 },
      });
    });

    it('5회 시도 도달 시 코드 삭제', async () => {
      mockPrisma.emailVerificationCode.findFirst.mockResolvedValue(
        makeCode({
          codeHash: await bcrypt.hash('123456', 10),
          verifiedAt: now,
          attemptCount: 4,
        }),
      );

      const err = await service
        .validateVerifiedSignupCode({
          email: 'test@example.com',
          verificationId: 'request-1',
          code: '000000',
        })
        .catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(mockPrisma.emailVerificationCode.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });
});
