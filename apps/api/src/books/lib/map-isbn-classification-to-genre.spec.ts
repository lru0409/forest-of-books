import { mapIsbnClassificationToGenre } from './map-isbn-classification-to-genre';

describe('mapIsbnClassificationToGenre', () => {
  it.each([
    ['03810', 'LITERATURE'],
    ['03830', 'LITERATURE'],
    ['03800', 'LITERATURE'],
    ['03100', 'PHILOSOPHY_PSYCHOLOGY_RELIGION'],
    ['03180', 'PHILOSOPHY_PSYCHOLOGY_RELIGION'],
    ['03230', 'PHILOSOPHY_PSYCHOLOGY_RELIGION'],
    ['03190', 'SELF_DEVELOPMENT'],
    ['03300', 'SOCIAL_POLITICS'],
    ['03370', 'SOCIAL_POLITICS'],
    ['03320', 'ECONOMICS_BUSINESS'],
    ['03400', 'SCIENCE'],
    ['93560', 'TECHNOLOGY_IT'],
    ['13000', 'OTHER'],
    ['13004', 'TECHNOLOGY_IT'],
    ['13510', 'HEALTH_LIFESTYLE'],
    ['13590', 'HEALTH_LIFESTYLE'],
    ['03600', 'ART_CULTURE'],
    ['13740', 'LANGUAGE'],
    ['03900', 'HISTORY'],
    ['03990', 'HISTORY'],
    ['13980', 'TRAVEL'],
  ])('내용 분류: 부가기호 %s → %s', (addCode, expected) => {
    expect(mapIsbnClassificationToGenre(addCode)).toBe(expected);
  });

  it.each([
    ['77810', 'CHILDREN'], // 아동 대상 그림책도 어린이
    ['73400', 'CHILDREN'],
    ['43810', 'TEEN'],
    ['53410', 'OTHER'], // 중고등 학습참고서
    ['63710', 'OTHER'], // 초등 학습참고서
    ['07810', 'COMICS'],
  ])('독자대상·발행형태가 내용 분류보다 우선: %s → %s', (addCode, expected) => {
    expect(mapIsbnClassificationToGenre(addCode)).toBe(expected);
  });

  it('KDC가 있으면 내용 분류는 KDC로 정한다', () => {
    expect(mapIsbnClassificationToGenre('03810', '909')).toBe('HISTORY');
  });

  it('KDC가 있어도 독자대상이 우선', () => {
    expect(mapIsbnClassificationToGenre('73810', '813.7')).toBe('CHILDREN');
  });

  it('부가기호가 없으면 KDC로 정한다', () => {
    expect(mapIsbnClassificationToGenre('', '813.7')).toBe('LITERATURE');
  });

  it.each([
    ['', ''],
    ['   ', ''],
    ['03', ''],
    ['abcde', 'xyz'],
  ])('부가기호와 KDC 모두 판별할 수 없으면(%j, %j) OTHER', (addCode, kdc) => {
    expect(mapIsbnClassificationToGenre(addCode, kdc)).toBe('OTHER');
  });
});
