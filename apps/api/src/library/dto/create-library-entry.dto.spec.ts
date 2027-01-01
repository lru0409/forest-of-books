import 'reflect-metadata';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import {
  CreateLibraryEntryDto,
  CreateLibraryEntryNoteDto,
  CreateLibraryEntryUnsharedBookDto,
} from './create-library-entry.dto';

describe('CreateLibraryEntryUnsharedBookDto', () => {
  const validateSourceUrl = (sourceUrl: string) =>
    validate(
      plainToInstance(CreateLibraryEntryUnsharedBookDto, {
        title: '토지',
        author: '박경리',
        sourceUrl,
      }),
    );

  it.each(['https://search.daum.net/search?w=bookpage&bookId=1', 'http://example.com/book'])(
    'http(s) 주소인 sourceUrl은 통과: %s',
    async (sourceUrl) => {
      await expect(validateSourceUrl(sourceUrl)).resolves.toEqual([]);
    },
  );

  it.each(['javascript:alert(1)', 'search.daum.net/book', 'ftp://example.com/book'])(
    'http(s) 주소가 아닌 sourceUrl은 거부: %s',
    async (sourceUrl) => {
      const errors = await validateSourceUrl(sourceUrl);
      expect(errors.map((error) => error.property)).toEqual(['sourceUrl']);
    },
  );

  const validatePublishedAt = (publishedAt: unknown) =>
    validate(
      plainToInstance(CreateLibraryEntryUnsharedBookDto, {
        title: '토지',
        author: '박경리',
        publishedAt,
      }),
    );

  it.each(['1994-01-01', '2024-02-29'])('YYYY-MM-DD 출간일은 통과: %s', async (publishedAt) => {
    await expect(validatePublishedAt(publishedAt)).resolves.toEqual([]);
  });

  it.each(['1994-01-01T00:00:00.000Z', '1994-1-1', '2019-02-30', '19940101'])(
    '날짜만 있는 형식이 아니거나 없는 날짜인 출간일은 거부: %s',
    async (publishedAt) => {
      const errors = await validatePublishedAt(publishedAt);
      expect(errors.map((error) => error.property)).toEqual(['publishedAt']);
    },
  );
});

describe('CreateLibraryEntryDto', () => {
  const validateIsbn = (isbn: unknown) =>
    validate(plainToInstance(CreateLibraryEntryDto, { isbn }));

  it('unsharedBook 안의 값도 검증', async () => {
    const errors = await validate(
      plainToInstance(CreateLibraryEntryDto, { unsharedBook: { title: '토지' } }),
    );
    expect(errors.map((error) => error.property)).toEqual(['unsharedBook']);
  });

  it.each(['9788930057004', '9791130699462', '8930057004', '043942089X', undefined])(
    '체크섬이 맞는 ISBN-10/13과 생략한 isbn은 통과: %s',
    async (isbn) => {
      await expect(validateIsbn(isbn)).resolves.toEqual([]);
    },
  );

  it.each([
    '9788930057000', // 체크섬 오류
    '8930057007', // 체크섬 오류
    '978-89-300-5700-4', // 하이픈 포함
    '9771976286002', // 잡지 ISSN
    '4808997293315', // 판매처 전자책 코드
    '487T150316211',
    '',
    9788930057004,
  ])('유효한 ISBN이 아니면 거부: %s', async (isbn) => {
    const errors = await validateIsbn(isbn);
    expect(errors.map((error) => error.property)).toEqual(['isbn']);
  });
});

describe('CreateLibraryEntryNoteDto', () => {
  const validateRating = (rating: unknown) =>
    validate(plainToInstance(CreateLibraryEntryNoteDto, { rating }));

  it.each([0.5, 1, 3.5, 5, null, undefined])(
    '0.5점 단위 별점과 빈 별점은 통과: %s',
    async (rating) => {
      await expect(validateRating(rating)).resolves.toEqual([]);
    },
  );

  it.each([0, 0.3, 1.25, 5.5, -1, '3'])(
    '0.5점 단위가 아니거나 범위를 벗어난 별점은 거부: %s',
    async (rating) => {
      const errors = await validateRating(rating);
      expect(errors.map((error) => error.property)).toEqual(['rating']);
    },
  );
});
