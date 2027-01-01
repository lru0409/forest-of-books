import {
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';

import { PostItemsService, postEntryInclude } from 'src/community/posts/post-items.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { BooksService } from './books.service';
import { KAKAO_BOOK_TIMEOUT_MS, KAKAO_BOOK_SEARCH_URL } from './lib/constants';

type MockConfigService = {
  get: jest.Mock;
};

type MockPrismaService = {
  book: { findUnique: jest.Mock };
  libraryEntry: {
    count: jest.Mock;
    aggregate: jest.Mock;
    findUnique: jest.Mock;
    findMany: jest.Mock;
  };
};

type MockPostItemsService = { toPostItems: jest.Mock };

const createMockPrisma = (): MockPrismaService => ({
  book: { findUnique: jest.fn() },
  libraryEntry: {
    count: jest.fn(),
    aggregate: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
});

const createMockConfigService = (config: Record<string, string>): MockConfigService => ({
  get: jest.fn((key: string) => config[key]),
});

const makeFetchResponse = (overrides: { ok?: boolean; status?: number; json: unknown }) => ({
  ok: overrides.ok ?? true,
  status: overrides.status ?? 200,
  json: jest.fn().mockResolvedValue(overrides.json),
});

const makeKakaoDoc = (overrides: Record<string, unknown> = {}) => ({
  title: '토지',
  contents: '박경리 대하소설',
  url: 'https://search.daum.net/search?q=토지',
  isbn: '8930057004 9788930057004',
  datetime: '1994-01-01T00:00:00.000+09:00',
  authors: ['박경리'],
  publisher: '나남출판',
  translators: [],
  price: 10000,
  sale_price: 9000,
  thumbnail: 'https://search1.kakaocdn.net/thumb/R120x174/cover.jpg',
  status: '정상',
  ...overrides,
});

const makeKakaoResponse = (
  documents: unknown[],
  meta: { total_count?: number; pageable_count?: number; is_end?: boolean } = {},
) =>
  makeFetchResponse({
    json: {
      meta: {
        total_count: meta.total_count ?? documents.length,
        pageable_count: meta.pageable_count ?? documents.length,
        is_end: meta.is_end ?? true,
      },
      documents,
    },
  }) as unknown as Response;

describe('BooksService', () => {
  let service: BooksService;
  let mockConfigService: MockConfigService;
  let mockPrisma: MockPrismaService;
  let mockPostItems: MockPostItemsService;
  let fetchSpy: jest.SpyInstance;

  beforeEach(async () => {
    mockConfigService = createMockConfigService({ API_KAKAO_REST_KEY: 'test-kakao-key' });
    mockPrisma = createMockPrisma();
    mockPostItems = { toPostItems: jest.fn() };
    fetchSpy = jest.spyOn(global, 'fetch');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: ConfigService, useValue: mockConfigService },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PostItemsService, useValue: mockPostItems },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('search', () => {
    it('API_KAKAO_REST_KEY 없으면 InternalServerErrorException', async () => {
      mockConfigService = createMockConfigService({});
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          BooksService,
          { provide: ConfigService, useValue: mockConfigService },
          { provide: PrismaService, useValue: mockPrisma },
          { provide: PostItemsService, useValue: mockPostItems },
        ],
      }).compile();
      service = module.get<BooksService>(BooksService);

      await expect(service.search('토지')).rejects.toBeInstanceOf(InternalServerErrorException);
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('카카오 응답이 실패(ok: false)면 InternalServerErrorException', async () => {
      fetchSpy.mockResolvedValue(
        makeFetchResponse({ ok: false, status: 500, json: {} }) as unknown as Response,
      );

      await expect(service.search('토지')).rejects.toBeInstanceOf(InternalServerErrorException);
    });

    it('query/page/limit와 REST 키 헤더로 카카오 API를 호출', async () => {
      fetchSpy.mockResolvedValue(makeKakaoResponse([]));

      await service.search('토지', 2, 20);

      expect(fetchSpy).toHaveBeenCalledWith(
        `${KAKAO_BOOK_SEARCH_URL}?query=%ED%86%A0%EC%A7%80&page=2&size=20`,
        {
          headers: { Authorization: 'KakaoAK test-kakao-key' },
          signal: expect.any(AbortSignal) as AbortSignal,
        },
      );
    });

    it('타임아웃·네트워크 오류면 InternalServerErrorException', async () => {
      fetchSpy.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));

      await expect(service.search('토지')).rejects.toBeInstanceOf(InternalServerErrorException);
    });

    it('정상 케이스: documents를 SearchBookItemDto로 매핑', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([makeKakaoDoc({ authors: ['박경리', '홍길동'] })]),
      );

      const result = await service.search('토지');

      expect(result).toEqual({
        total: 1,
        items: [
          {
            id: '9788930057004',
            title: '토지',
            author: '박경리, 홍길동',
            publisher: '나남출판',
            isbn: '9788930057004',
            coverUrl: 'https://search1.kakaocdn.net/thumb/R120x174/cover.jpg',
            description: '박경리 대하소설',
            sourceUrl: 'https://search.daum.net/search?q=토지',
            publishedAt: '1994-01-01',
          },
        ],
      });
    });

    it('ISBN13이 없으면 ISBN10을 쓰고, ISBN이 아예 없으면 id는 url로 대체', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([
          makeKakaoDoc({ isbn: '8930057004' }),
          makeKakaoDoc({ isbn: '', url: 'https://search.daum.net/no-isbn' }),
        ]),
      );

      const result = await service.search('토지');

      expect(result.items[0]).toHaveProperty('id', '8930057004');
      expect(result.items[0]).toHaveProperty('isbn', '8930057004');
      expect(result.items[1]).toHaveProperty('id', 'https://search.daum.net/no-isbn');
      expect(result.items[1]).not.toHaveProperty('isbn');
    });

    it.each([
      ['잡지(ISSN)', '197628600X 9771976286002'],
      ['전자책', ' 4808997293315'],
      ['세트 상품', ' 2090000073874'],
      ['영문이 섞인 코드', ' 487T150316211'],
    ])('유효한 ISBN이 아닌 코드면 isbn을 생략: %s', async (_, isbn) => {
      fetchSpy.mockResolvedValue(makeKakaoResponse([makeKakaoDoc({ isbn })]));

      const result = await service.search('토지');

      expect(result.items[0]).toHaveProperty('id', isbn.split(' ')[1]);
      expect(result.items[0]).not.toHaveProperty('isbn');
    });

    it('빈 문자열인 출판사/표지/소개/url/출간일은 응답에서 생략', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([
          makeKakaoDoc({ publisher: '', thumbnail: '', contents: '', url: '', datetime: '' }),
        ]),
      );

      const result = await service.search('토지');

      expect(result.items).toStrictEqual([
        { id: '9788930057004', title: '토지', author: '박경리', isbn: '9788930057004' },
      ]);
    });

    it('마지막 페이지가 아니면 total은 pageable_count와 50페이지 한도 중 작은 값', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([makeKakaoDoc()], { pageable_count: 800, is_end: false }),
      );

      const result = await service.search('토지', 1, 10);

      expect(result.total).toBe(500);
    });

    it('마지막 페이지면 total은 지금까지 받은 건수', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([makeKakaoDoc(), makeKakaoDoc()], { pageable_count: 30, is_end: true }),
      );

      const result = await service.search('토지', 3, 10);

      expect(result.total).toBe(22);
    });
  });

  describe('findByIsbn', () => {
    const isbn = '9788930057004';

    it('isbn 대상 검색으로 카카오를 호출해 책 정보를 반환', async () => {
      const signal = new AbortController().signal;
      const timeoutSpy = jest.spyOn(AbortSignal, 'timeout').mockReturnValue(signal);
      fetchSpy.mockResolvedValue(makeKakaoResponse([makeKakaoDoc()]));

      const result = await service.findByIsbn(isbn);

      expect(timeoutSpy).toHaveBeenCalledWith(KAKAO_BOOK_TIMEOUT_MS);
      expect(fetchSpy).toHaveBeenCalledWith(`${KAKAO_BOOK_SEARCH_URL}?query=${isbn}&target=isbn`, {
        headers: { Authorization: 'KakaoAK test-kakao-key' },
        signal,
      });
      expect(result).toEqual({
        id: isbn,
        title: '토지',
        author: '박경리',
        publisher: '나남출판',
        isbn,
        coverUrl: 'https://search1.kakaocdn.net/thumb/R120x174/cover.jpg',
        description: '박경리 대하소설',
        sourceUrl: 'https://search.daum.net/search?q=토지',
        publishedAt: '1994-01-01',
      });
      timeoutSpy.mockRestore();
    });

    it('ISBN10으로 조회해도 ISBN13이 담긴 책 정보를 반환', async () => {
      fetchSpy.mockResolvedValue(makeKakaoResponse([makeKakaoDoc()]));

      await expect(service.findByIsbn('8930057004')).resolves.toHaveProperty('isbn', isbn);
    });

    it('검색 결과가 없으면 null', async () => {
      fetchSpy.mockResolvedValue(makeKakaoResponse([]));

      await expect(service.findByIsbn(isbn)).resolves.toBeNull();
    });

    it('isbn이 일치하는 결과가 없으면 null', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([makeKakaoDoc({ isbn: '1130699463 9791130699462' })]),
      );

      await expect(service.findByIsbn(isbn)).resolves.toBeNull();
    });

    it('일치한 결과의 ISBN13 자리가 잡지 코드(ISSN)면 null', async () => {
      fetchSpy.mockResolvedValue(
        makeKakaoResponse([makeKakaoDoc({ isbn: '197628600X 9771976286002' })]),
      );

      await expect(service.findByIsbn('197628600X')).resolves.toBeNull();
    });

    it('카카오 응답이 실패(ok: false)면 ServiceUnavailableException', async () => {
      fetchSpy.mockResolvedValue(
        makeFetchResponse({ ok: false, status: 500, json: {} }) as unknown as Response,
      );

      await expect(service.findByIsbn(isbn)).rejects.toBeInstanceOf(ServiceUnavailableException);
    });

    it('타임아웃·네트워크 오류면 ServiceUnavailableException', async () => {
      fetchSpy.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));

      await expect(service.findByIsbn(isbn)).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });

  describe('findOne', () => {
    const book = {
      id: 'book-1',
      title: '토지',
      author: '박경리',
      genre: 'LITERATURE',
      publisher: '나남출판',
      coverUrl: 'cover.png',
      description: '책 소개',
      sourceUrl: 'https://search.daum.net/search?q=토지',
      publishedAt: new Date('1994-01-01T00:00:00.000Z'),
    };

    const setupCounts = (average: number | null) => {
      mockPrisma.book.findUnique.mockResolvedValue(book);
      mockPrisma.libraryEntry.count.mockImplementation(
        ({ where }: { where: { isPublic?: boolean; status?: string } }) =>
          Promise.resolve(where.isPublic ? 7 : where.status === 'READING' ? 3 : 5),
      );
      mockPrisma.libraryEntry.aggregate.mockResolvedValue({ _avg: { rating: average } });
    };

    it('책이 없으면 NotFoundException', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('책 정보와 통계를 반환하고, 비로그인이면 내 서재 조회 없이 myLibraryEntryId는 null', async () => {
      setupCounts(4.26);

      const result = await service.findOne('book-1');

      expect(result).toEqual({
        id: 'book-1',
        title: '토지',
        author: '박경리',
        genre: 'LITERATURE',
        publisher: '나남출판',
        coverUrl: 'cover.png',
        description: '책 소개',
        sourceUrl: 'https://search.daum.net/search?q=토지',
        publishedAt: '1994-01-01',
        publicNoteCount: 7,
        averageRating: 4.3,
        readingCount: 3,
        completedCount: 5,
        myLibraryEntryId: null,
        myPost: null,
      });
      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { bookId: 'book-1', isPublic: true },
      });
      expect(mockPrisma.libraryEntry.aggregate).toHaveBeenCalledWith({
        where: { bookId: 'book-1', isPublic: true, rating: { not: null } },
        _avg: { rating: true },
      });
      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { bookId: 'book-1', status: 'READING' },
      });
      expect(mockPrisma.libraryEntry.count).toHaveBeenCalledWith({
        where: { bookId: 'book-1', status: 'COMPLETED' },
      });
      expect(mockPrisma.libraryEntry.findUnique).not.toHaveBeenCalled();
    });

    it('공개 별점이 하나도 없으면 averageRating은 null', async () => {
      setupCounts(null);

      const result = await service.findOne('book-1');

      expect(result.averageRating).toBeNull();
    });

    it('내 노트가 공개면 카드 데이터를 더 조회해 id와 함께 반환', async () => {
      setupCounts(4);
      const myEntry = { id: 'my-entry', isPublic: true };
      const myPublicEntry = { id: 'my-entry', user: { id: 'user-1' } };
      const myPostItem = { entryId: 'my-entry' };
      mockPrisma.libraryEntry.findUnique
        .mockResolvedValueOnce(myEntry)
        .mockResolvedValueOnce(myPublicEntry);
      mockPostItems.toPostItems.mockResolvedValue([myPostItem]);

      const result = await service.findOne('book-1', 'user-1');

      expect(mockPrisma.libraryEntry.findUnique).toHaveBeenNthCalledWith(1, {
        where: { userId_bookId: { userId: 'user-1', bookId: 'book-1' } },
        select: { id: true, isPublic: true },
      });
      expect(mockPrisma.libraryEntry.findUnique).toHaveBeenNthCalledWith(2, {
        where: { id: 'my-entry' },
        include: postEntryInclude,
      });
      expect(mockPostItems.toPostItems).toHaveBeenCalledWith([myPublicEntry], 'user-1');
      expect(result.myLibraryEntryId).toBe('my-entry');
      expect(result.myPost).toBe(myPostItem);
    });

    it('내 노트가 비공개면 id만 반환하고 카드는 null', async () => {
      setupCounts(4);
      mockPrisma.libraryEntry.findUnique.mockResolvedValue({ id: 'my-entry', isPublic: false });

      const result = await service.findOne('book-1', 'user-1');

      expect(mockPrisma.libraryEntry.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPostItems.toPostItems).not.toHaveBeenCalled();
      expect(result.myLibraryEntryId).toBe('my-entry');
      expect(result.myPost).toBeNull();
    });

    it('로그인했지만 내 서재에 없으면 myLibraryEntryId와 myPost는 null', async () => {
      setupCounts(4);
      mockPrisma.libraryEntry.findUnique.mockResolvedValue(null);

      const result = await service.findOne('book-1', 'user-1');

      expect(mockPostItems.toPostItems).not.toHaveBeenCalled();
      expect(result.myLibraryEntryId).toBeNull();
      expect(result.myPost).toBeNull();
    });
  });
});
