import { Genre } from '@repo/db';

/**
 * 국립중앙도서관 서지정보의 ISBN 부가기호(5자리)와 KDC로 장르를 정한다.
 * - 부가기호 1번째 자리(독자대상): 7 아동, 4 청소년, 5·6 학습참고서
 * - 부가기호 2번째 자리(발행형태): 7 그림책·만화
 * - 내용 분류: KDC가 있으면 KDC 앞 세 자리, 없으면 부가기호 3~5번째 자리 (KDC 방식)
 */
export function mapIsbnClassificationToGenre(addCode: string, kdc = ''): Genre {
  const code = addCode.trim();
  const readerCode = code.charAt(0);
  const formCode = code.charAt(1);

  if (readerCode === '7') return 'CHILDREN';
  if (readerCode === '4') return 'TEEN';
  if (readerCode === '5' || readerCode === '6') return 'OTHER';
  if (formCode === '7') return 'COMICS';

  const contentCode = kdc.trim().match(/^\d{3}/)?.[0] ?? code.slice(2).match(/^\d{3}$/)?.[0];
  return contentCode ? mapContentCodeToGenre(contentCode) : 'OTHER';
}

function mapContentCodeToGenre(code: string): Genre {
  const division = code.slice(0, 2);

  switch (code.charAt(0)) {
    case '0':
      return code === '004' || code === '005' ? 'TECHNOLOGY_IT' : 'OTHER';
    case '1':
      return division === '19' ? 'SELF_DEVELOPMENT' : 'PHILOSOPHY_PSYCHOLOGY_RELIGION';
    case '2':
      return 'PHILOSOPHY_PSYCHOLOGY_RELIGION';
    case '3':
      return division === '32' ? 'ECONOMICS_BUSINESS' : 'SOCIAL_POLITICS';
    case '4':
      return 'SCIENCE';
    case '5':
      return division === '51' || division === '59' ? 'HEALTH_LIFESTYLE' : 'TECHNOLOGY_IT';
    case '6':
      return 'ART_CULTURE';
    case '7':
      return 'LANGUAGE';
    case '8':
      return 'LITERATURE';
    case '9':
      return division === '98' ? 'TRAVEL' : 'HISTORY';
    default:
      return 'OTHER';
  }
}
