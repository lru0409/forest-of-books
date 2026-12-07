import 'reflect-metadata';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { CreateLibraryEntryBookDto } from './create-library-entry.dto';

describe('CreateLibraryEntryBookDto', () => {
  const validateSourceUrl = (sourceUrl: string) =>
    validate(
      plainToInstance(CreateLibraryEntryBookDto, { title: '토지', author: '박경리', sourceUrl }),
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
});
