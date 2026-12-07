export interface KakaoBookDocument {
  title: string;
  contents: string;
  url: string;
  isbn: string; // "ISBN10 ISBN13" 형태로 공백 구분, 둘 중 하나만 있거나 빈 문자열일 수 있음
  datetime: string;
  authors: string[];
  publisher: string;
  translators: string[];
  price: number;
  sale_price: number;
  thumbnail: string;
  status: string;
}

export interface KakaoBookSearchResponse {
  meta: {
    total_count: number;
    pageable_count: number;
    is_end: boolean;
  };
  documents: KakaoBookDocument[];
}
