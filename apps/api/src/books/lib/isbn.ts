import { applyDecorators } from '@nestjs/common';
import { isISBN, IsISBN, Matches } from 'class-validator';

// class-validator의 isISBN은 잡지 ISSN(977...)이나 판매처 전자책 코드(480...)도 통과시키므로 자릿수와 접두어를 함께 검사한다
const ISBN_PATTERN = /^(97[89]\d{10}|\d{9}[\dX])$/;

export function isValidIsbn(value: string): boolean {
  return ISBN_PATTERN.test(value) && isISBN(value);
}

// 하이픈 없는 ISBN-10/13만 통과시킨다 (체크섬 포함)
export function IsValidIsbn(): PropertyDecorator {
  return applyDecorators(Matches(ISBN_PATTERN), IsISBN());
}
