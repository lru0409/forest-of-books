// 본인 확인(이메일 인증, 소셜 로그인) 후 가입을 마쳐야 하는 시간
export const SIGNUP_TIME_LIMIT_MS = 60 * 60 * 1000; // 1시간

// 소셜 로그인 신규 유저의 pending token을 담는 쿠키 이름
export const SOCIAL_PENDING_TOKEN_COOKIE = 'social_pending_token';

// 이메일 인증 코드
export const EMAIL_VERIFICATION_CODE_LENGTH = 6;
export const EMAIL_VERIFICATION_CODE_EXPIRES_IN_MS = 10 * 60 * 1000; // 10분
export const EMAIL_VERIFICATION_CODE_MAX_ATTEMPTS = 5;
export const EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60 * 1000; // 같은 이메일 재발송 대기 시간

// 외부 서비스 응답 대기 시간 (웹의 요청 제한 10초보다 짧게)
export const SMTP_TIMEOUT_MS = 8 * 1000;
export const OAUTH_TIMEOUT_MS = 5 * 1000;

// 프로필 소개 최대 글자 수
export const BIO_MAX_LENGTH = 160;
