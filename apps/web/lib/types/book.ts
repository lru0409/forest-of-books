export type Genre =
  | 'LITERATURE'
  | 'PHILOSOPHY_PSYCHOLOGY_RELIGION'
  | 'SELF_DEVELOPMENT'
  | 'SOCIAL_POLITICS'
  | 'ECONOMICS_BUSINESS'
  | 'SCIENCE'
  | 'TECHNOLOGY_IT'
  | 'HEALTH_LIFESTYLE'
  | 'ART_CULTURE'
  | 'LANGUAGE'
  | 'HISTORY'
  | 'TRAVEL'
  | 'CHILDREN'
  | 'TEEN'
  | 'COMICS'
  | 'OTHER';

// 책 검색 API 결과
export type SearchBook = {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  isbn?: string;
  coverUrl?: string;
  description?: string;
  sourceUrl?: string;
  publishedAt?: string; // YYYY-MM-DD
};

// 새 책으로 서재에 등록할 때 보내는 정보
// isbn이 있으면 서버가 책 정보를 조회해 다른 유저와 공유하고, 없으면 보낸 정보로 나만의 책을 만든다
export type NewBookInput =
  | { isbn: string }
  | { unsharedBook: Omit<SearchBook, 'id' | 'isbn'> & { genre?: Genre } };
