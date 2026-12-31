import {
  Controller,
  Get,
  Req,
  Res,
  UseGuards,
  Post,
  Body,
  Query,
  UnauthorizedException,
  HttpCode,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { RATE_LIMITS } from 'src/common/rate-limit';

import { SIGNUP_TIME_LIMIT_MS, SOCIAL_PENDING_TOKEN_COOKIE } from './constants/auth.constant';
import { AuthService } from './auth.service';
import { EmailVerificationService } from './email-verification.service';
import {
  SendCodeDto,
  VerifySignupCodeDto,
  CheckNicknameDto,
  RegisterDto,
  SocialRegisterDto,
  LoginDto,
  ResetPasswordDto,
  CheckNicknameResponseDto,
  AuthTokenResponseDto,
  SendCodeResponseDto,
} from './dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private emailVerificationService: EmailVerificationService,
  ) {}

  @Get('naver')
  @UseGuards(AuthGuard('naver'))
  naverLogin() {
    // Passport가 네이버 로그인 페이지로 리다이렉트 처리
  }

  @Get('kakao')
  @UseGuards(AuthGuard('kakao'))
  kakaoLogin() {
    // Passport가 카카오 로그인 페이지로 리다이렉트 처리
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    // Passport가 구글 로그인 페이지로 리다이렉트 처리
  }

  @Get('naver/callback')
  @UseGuards(AuthGuard('naver'))
  async naverCallback(@Req() req: Request, @Res() res: Response) {
    const { naverId } = req.user as { naverId: string };
    return this.handleSocialCallback(res, { naverId }, () =>
      this.authService.findUserByNaverId(naverId),
    );
  }

  @Get('kakao/callback')
  @UseGuards(AuthGuard('kakao'))
  async kakaoCallback(@Req() req: Request, @Res() res: Response) {
    const { kakaoId } = req.user as { kakaoId: string };
    return this.handleSocialCallback(res, { kakaoId }, () =>
      this.authService.findUserByKakaoId(kakaoId),
    );
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const { googleId } = req.user as { googleId: string };
    return this.handleSocialCallback(res, { googleId }, () =>
      this.authService.findUserByGoogleId(googleId),
    );
  }

  private async handleSocialCallback(
    res: Response,
    profile: { naverId?: string; kakaoId?: string; googleId?: string },
    findExistingUser: () => Promise<{ id: string } | null>,
  ) {
    const frontendUrl = process.env.API_FRONTEND_URL ?? 'http://localhost:3000';

    const existingUser = await findExistingUser();
    if (existingUser) {
      const token = this.authService.issueToken(existingUser.id);
      res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
      return;
    }

    const socialPendingToken = this.authService.issueSocialPendingToken(profile);
    res.cookie(SOCIAL_PENDING_TOKEN_COOKIE, socialPendingToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: SIGNUP_TIME_LIMIT_MS,
    });
    res.redirect(`${frontendUrl}/signup?step=2&social_login=true`);
  }

  @Post('email-verifications')
  @Throttle({ default: RATE_LIMITS.sendCode })
  async sendSignupCode(@Body() body: SendCodeDto): Promise<SendCodeResponseDto> {
    const verificationId = await this.emailVerificationService.sendSignupCode(body.email);
    return { verificationId };
  }

  @Post('email-verifications/verify')
  @Throttle({ default: RATE_LIMITS.verifyCode })
  @HttpCode(204)
  async verifySignupCode(@Body() body: VerifySignupCodeDto) {
    await this.emailVerificationService.verifySignupCode(body);
    return null;
  }

  @Get('check-nickname')
  async checkNickname(@Query() query: CheckNicknameDto): Promise<CheckNicknameResponseDto> {
    const existingNicknameUser = await this.authService.findUserByNickname(query.nickname);
    return { available: !existingNicknameUser };
  }

  @Post('social/register')
  @Throttle({ default: RATE_LIMITS.register })
  async socialRegister(
    @Body() body: SocialRegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokenResponseDto> {
    const socialPendingToken = req.cookies[SOCIAL_PENDING_TOKEN_COOKIE];
    if (typeof socialPendingToken !== 'string') throw new UnauthorizedException();
    res.clearCookie(SOCIAL_PENDING_TOKEN_COOKIE);
    const token = await this.authService.socialRegister(socialPendingToken, body);
    return { token };
  }

  @Post('register')
  @Throttle({ default: RATE_LIMITS.register })
  async register(@Body() body: RegisterDto): Promise<AuthTokenResponseDto> {
    const token = await this.authService.register(body);
    return { token };
  }

  @Post('login')
  @Throttle({ default: RATE_LIMITS.login })
  async login(@Body() body: LoginDto): Promise<AuthTokenResponseDto> {
    const token = await this.authService.login(body);
    return { token };
  }

  @Post('password-resets')
  @Throttle({ default: RATE_LIMITS.sendCode })
  async sendPasswordResetCode(@Body() body: SendCodeDto): Promise<SendCodeResponseDto> {
    const verificationId = await this.emailVerificationService.sendPasswordResetCode(body.email);
    return { verificationId };
  }

  @Post('password-resets/confirm')
  @Throttle({ default: RATE_LIMITS.verifyCode })
  @HttpCode(204)
  async resetPassword(@Body() body: ResetPasswordDto): Promise<void> {
    await this.authService.resetPassword(body);
  }
}
