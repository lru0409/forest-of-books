import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-kakao';

import { TimeoutAgent } from 'src/common/timeout-agent';

import { OAUTH_TIMEOUT_MS } from '../constants/auth.constant';

@Injectable()
export class KakaoStrategy extends PassportStrategy(Strategy, 'kakao') {
  // 라이브러리 타입에 빠져 있어 직접 선언한다 (passport-oauth2에서 상속)
  declare protected readonly _oauth2: { setAgent(agent: TimeoutAgent): void };

  constructor() {
    super({
      clientID: process.env.API_KAKAO_CLIENT_ID ?? '',
      clientSecret: process.env.API_KAKAO_CLIENT_SECRET ?? '',
      callbackURL: process.env.API_KAKAO_CALLBACK_URL ?? '',
    });
    this._oauth2.setAgent(new TimeoutAgent(OAUTH_TIMEOUT_MS));
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: (error: unknown, user?: unknown) => void,
  ): Promise<void> {
    done(null, { kakaoId: String(profile.id) });
  }
}
