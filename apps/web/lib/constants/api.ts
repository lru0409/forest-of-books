export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// 서버 요청 제한(429)에 걸렸을 때 보여주는 공통 문구
export const TOO_MANY_REQUESTS_MESSAGE = '요청이 너무 많아요.\n잠시 후 다시 시도해주세요.';
