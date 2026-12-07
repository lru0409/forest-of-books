export type Genre =
  | 'NOVEL'
  | 'POETRY'
  | 'ESSAY'
  | 'HUMANITIES'
  | 'SOCIAL_POLITICS'
  | 'ECONOMICS_BUSINESS'
  | 'SELF_DEVELOPMENT'
  | 'SCIENCE_TECHNOLOGY'
  | 'HISTORY'
  | 'ART_CULTURE'
  | 'TRAVEL'
  | 'CHILDREN_TEEN'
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
};

// 새 책으로 서재에 등록할 때 보내는 정보. genre를 생략하면 서버가 추정한다
export type NewBookInput = Omit<SearchBook, 'id'> & { genre?: Genre };
