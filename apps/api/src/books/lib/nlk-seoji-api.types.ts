export interface NlkSeojiDoc {
  EA_ISBN: string;
  EA_ADD_CODE: string; // ISBN 부가기호 5자리 (독자대상, 발행형태, 내용분류 3자리)
  SET_ADD_CODE: string; // 세트 레코드는 EA_ADD_CODE 대신 여기에 부가기호가 있다
  KDC: string; // 도서관 정리 후 채워지는 값이라 최근 책은 대부분 비어 있다
}

export interface NlkSeojiResponse {
  TOTAL_COUNT?: string;
  docs?: NlkSeojiDoc[];
  RESULT?: string;
  ERR_CODE?: string;
  ERR_MESSAGE?: string;
}
