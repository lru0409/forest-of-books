const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const RATE_LIMITS = {
  default: { limit: 120, ttl: MINUTE }, // 전역 기본값
  login: { limit: 10, ttl: MINUTE }, // 비밀번호 무차별 대입 방지
  changePassword: { limit: 5, ttl: MINUTE }, // 토큰 탈취 시 현재 비밀번호 대입 방지
  sendEmailVerification: { limit: 5, ttl: 10 * MINUTE }, // 메일 발송 남용 방지
  verifyEmailCode: { limit: 10, ttl: MINUTE }, // 인증 코드 대입 방지
  register: { limit: 10, ttl: HOUR }, // 봇 대량 가입 방지
  searchBooks: { limit: 30, ttl: MINUTE }, // 외부 API 쿼터 보호 (카카오 책 검색)
  createLibraryEntry: { limit: 20, ttl: MINUTE }, // 외부 API 쿼터 보호 (국립중앙도서관 장르 추정)
  uploadProfileImage: { limit: 10, ttl: MINUTE }, // 스토리지 비용
} as const;
