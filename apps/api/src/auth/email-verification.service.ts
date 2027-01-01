import {
  BadRequestException,
  ConflictException,
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import * as bcrypt from 'bcrypt';
import { randomInt, randomUUID } from 'crypto';
import nodemailer from 'nodemailer';

import { PrismaService } from 'src/prisma/prisma.service';
import {
  EMAIL_VERIFICATION_CODE_EXPIRES_IN_MS,
  EMAIL_VERIFICATION_CODE_LENGTH,
  EMAIL_VERIFICATION_CODE_MAX_ATTEMPTS,
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  SIGNUP_TIME_LIMIT_MS,
  SMTP_TIMEOUT_MS,
} from './constants/auth.constant';
import { generateVerificationEmailHtml } from './email-verification.template';

interface ValidateCodeParams {
  email: string;
  verificationId: string; // 코드를 요청한 브라우저만 아는 ID
  code: string;
}

interface VerificationMail {
  subject: string;
  description: string;
}

const SIGNUP_MAIL: VerificationMail = {
  subject: '책의 숲 - 이메일 인증 코드',
  description: '이메일 주소 확인을 위한 인증 코드입니다.',
};
const PASSWORD_RESET_MAIL: VerificationMail = {
  subject: '책의 숲 - 비밀번호 재설정 코드',
  description: '비밀번호 재설정을 위한 인증 코드입니다.',
};

@Injectable()
export class EmailVerificationService {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private generateCode() {
    return randomInt(0, 10 ** EMAIL_VERIFICATION_CODE_LENGTH)
      .toString()
      .padStart(EMAIL_VERIFICATION_CODE_LENGTH, '0');
  }

  private async sendCodeEmail(email: string, code: string, mail: VerificationMail) {
    const host = this.configService.get<string>('API_SMTP_HOST');
    const port = Number(this.configService.get<string>('API_SMTP_PORT'));
    const user = this.configService.get<string>('API_SMTP_USER');
    const pass = this.configService.get<string>('API_SMTP_PASS');
    const from = this.configService.get<string>('API_EMAIL_FROM');

    if (!host || !port || !user || !pass || !from) {
      throw new InternalServerErrorException('이메일 인증 코드를 전송하지 못했습니다.');
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      // 기본값은 연결 2분, 무응답 10분이라 짧게 제한한다
      dnsTimeout: SMTP_TIMEOUT_MS,
      connectionTimeout: SMTP_TIMEOUT_MS,
      greetingTimeout: SMTP_TIMEOUT_MS,
      socketTimeout: SMTP_TIMEOUT_MS,
    });

    await transporter.sendMail({
      from,
      to: email,
      messageId: `<${randomUUID()}@forest-of-books>`,
      subject: mail.subject,
      text: `${mail.description} 인증 코드는 ${code}입니다. 10분 안에 입력해 주세요.`,
      html: generateVerificationEmailHtml(code, mail.description),
    });
  }

  // 회원가입용 코드 발송
  async sendSignupCode(email: string): Promise<string> {
    const normalizedEmail = this.normalizeEmail(email);
    const existingEmailUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingEmailUser) {
      throw new ConflictException('이미 가입된 이메일입니다.');
    }

    return this.issueCode(normalizedEmail, SIGNUP_MAIL);
  }

  // 비밀번호 재설정용 코드 발송
  async sendPasswordResetCode(email: string): Promise<string> {
    const normalizedEmail = this.normalizeEmail(email);
    const user = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      throw new NotFoundException({
        errorCode: 'EMAIL_NOT_REGISTERED',
        message: '가입되지 않은 이메일입니다.',
      });
    }

    return this.issueCode(normalizedEmail, PASSWORD_RESET_MAIL);
  }

  // 요청 ID를 반환. 이메일만 아는 다른 사람이 방해하지 못하도록 같은 이메일의 다른 기록은 건드리지 않음
  private async issueCode(normalizedEmail: string, mail: VerificationMail): Promise<string> {
    const now = new Date();
    const latestCode = await this.prisma.emailVerificationCode.findFirst({
      where: { email: normalizedEmail },
      orderBy: { createdAt: 'desc' },
    });
    if (
      latestCode &&
      now.getTime() - latestCode.createdAt.getTime() < EMAIL_VERIFICATION_RESEND_COOLDOWN_MS
    ) {
      throw new HttpException(
        {
          errorCode: 'EMAIL_SEND_COOLDOWN',
          message: '인증 코드를 방금 보냈습니다. 잠시 후 다시 요청해 주세요.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = this.generateCode();
    const codeHash = await bcrypt.hash(code, 10);

    const emailVerificationCode = await this.prisma.emailVerificationCode.create({
      data: {
        id: randomUUID(), // 기본값(cuid)은 추측 가능성이 있어 요청 ID로 쓰지 않음
        email: normalizedEmail,
        codeHash,
        expiresAt: new Date(now.getTime() + EMAIL_VERIFICATION_CODE_EXPIRES_IN_MS),
      },
    });

    try {
      await this.sendCodeEmail(normalizedEmail, code, mail);
    } catch (error) {
      await this.prisma.emailVerificationCode.delete({
        where: { id: emailVerificationCode.id },
      });
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      throw new InternalServerErrorException('이메일 인증 코드를 전송하지 못했습니다.');
    }

    return emailVerificationCode.id;
  }

  async verifySignupCode(params: ValidateCodeParams) {
    const { id } = await this.validateCode(params);
    await this.prisma.emailVerificationCode.update({
      where: { id },
      data: { verifiedAt: new Date() },
    });
  }

  async validateCode({ email, verificationId, code }: ValidateCodeParams) {
    const now = new Date();

    // 유효한 이메일 인증 코드를 찾을 수 없는 경우
    const normalizedEmail = this.normalizeEmail(email);
    const emailVerificationCode = await this.prisma.emailVerificationCode.findFirst({
      where: { id: verificationId, email: normalizedEmail, verifiedAt: null },
    });
    if (!emailVerificationCode) {
      throw new BadRequestException({
        errorCode: 'EMAIL_VERIFICATION_CODE_NOT_FOUND',
        message: '이메일 인증 코드를 다시 요청해 주세요.',
      });
    }

    // 이메일 인증 코드가 만료된 경우
    if (emailVerificationCode.expiresAt <= now) {
      await this.prisma.emailVerificationCode.delete({
        where: { id: emailVerificationCode.id },
      });
      throw new GoneException({
        errorCode: 'EMAIL_VERIFICATION_CODE_EXPIRED',
        message: '이메일 인증 코드가 만료되었습니다.',
      });
    }

    await this.assertCodeMatches(emailVerificationCode, code);
    return emailVerificationCode;
  }

  // 가입 요청에 담긴 코드가 1단계에서 인증한 코드와 같은지 확인 (이메일만 아는 다른 사람의 가입 방지)
  async validateVerifiedSignupCode({ email, verificationId, code }: ValidateCodeParams) {
    const emailVerificationCode = await this.prisma.emailVerificationCode.findFirst({
      where: {
        id: verificationId,
        email: this.normalizeEmail(email),
        verifiedAt: { gt: new Date(Date.now() - SIGNUP_TIME_LIMIT_MS) },
      },
    });
    if (!emailVerificationCode) {
      throw new BadRequestException({
        errorCode: 'EMAIL_NOT_VERIFIED',
        message: '이메일 인증이 필요합니다.',
      });
    }

    await this.assertCodeMatches(emailVerificationCode, code);
  }

  // 코드가 일치하지 않으면 시도 횟수를 올리고, 최대 횟수에 도달하면 코드 삭제
  private async assertCodeMatches(
    emailVerificationCode: { id: string; codeHash: string; attemptCount: number },
    code: string,
  ) {
    const isCodeValid = await bcrypt.compare(code, emailVerificationCode.codeHash);
    if (!isCodeValid) {
      const nextAttemptCount = emailVerificationCode.attemptCount + 1;
      if (nextAttemptCount >= EMAIL_VERIFICATION_CODE_MAX_ATTEMPTS) {
        await this.prisma.emailVerificationCode.delete({
          where: { id: emailVerificationCode.id },
        });
      } else {
        await this.prisma.emailVerificationCode.update({
          where: { id: emailVerificationCode.id },
          data: { attemptCount: nextAttemptCount },
        });
      }
      throw new BadRequestException({
        errorCode: 'EMAIL_VERIFICATION_CODE_MISMATCH',
        message: '이메일 인증 코드가 일치하지 않습니다.',
        data: {
          attemptCount: nextAttemptCount,
          maxAttempts: EMAIL_VERIFICATION_CODE_MAX_ATTEMPTS,
        },
      });
    }
  }

  @Cron('0 0 * * *')
  async cleanupExpiredCodes() {
    const cutoff = new Date(Date.now() - SIGNUP_TIME_LIMIT_MS);
    await this.prisma.emailVerificationCode.deleteMany({
      where: {
        OR: [
          { verifiedAt: null, expiresAt: { lt: new Date() } },
          { verifiedAt: { not: null, lt: cutoff } },
        ],
      },
    });
  }
}
