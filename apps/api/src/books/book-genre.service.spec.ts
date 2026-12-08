import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';

import { BookGenreService } from './book-genre.service';
import { NLK_SEOJI_URL } from './lib/constants';

const makeFetchResponse = (overrides: { ok?: boolean; status?: number; json?: unknown }) =>
  ({
    ok: overrides.ok ?? true,
    status: overrides.status ?? 200,
    json: jest.fn().mockResolvedValue(overrides.json ?? {}),
  }) as unknown as Response;

const createService = async (config: Record<string, string>): Promise<BookGenreService> => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      BookGenreService,
      { provide: ConfigService, useValue: { get: jest.fn((key: string) => config[key]) } },
    ],
  }).compile();
  return module.get(BookGenreService);
};

describe('BookGenreService', () => {
  let service: BookGenreService;
  let fetchSpy: jest.SpyInstance;

  beforeEach(async () => {
    service = await createService({ API_NLK_CERT_KEY: 'test-cert-key' });
    fetchSpy = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('ISBN으로 서지정보를 조회해 부가기호를 장르로 매핑', async () => {
    fetchSpy.mockResolvedValue(
      makeFetchResponse({
        json: {
          TOTAL_COUNT: '1',
          docs: [{ EA_ISBN: '9788930057000', EA_ADD_CODE: '03900', SET_ADD_CODE: '', KDC: '' }],
        },
      }),
    );

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('HISTORY');
    expect(fetchSpy).toHaveBeenCalledWith(
      `${NLK_SEOJI_URL}?cert_key=test-cert-key&result_style=json&page_no=1&page_size=1&isbn=9788930057000`,
      { signal: expect.any(AbortSignal) as AbortSignal },
    );
  });

  it('세트 레코드면 SET_ADD_CODE로 매핑', async () => {
    fetchSpy.mockResolvedValue(
      makeFetchResponse({
        json: {
          TOTAL_COUNT: '1',
          docs: [{ EA_ISBN: '', EA_ADD_CODE: '', SET_ADD_CODE: '04810', KDC: '' }],
        },
      }),
    );

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('LITERATURE');
  });

  it('인증키가 없으면 호출 없이 OTHER', async () => {
    service = await createService({});

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('OTHER');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('응답이 실패(ok: false)면 OTHER', async () => {
    fetchSpy.mockResolvedValue(makeFetchResponse({ ok: false, status: 500 }));

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('OTHER');
  });

  it('에러 코드 응답이면 OTHER', async () => {
    fetchSpy.mockResolvedValue(
      makeFetchResponse({ json: { RESULT: 'ERROR', ERR_CODE: '011', ERR_MESSAGE: 'invalid key' } }),
    );

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('OTHER');
  });

  it('결과가 없으면 OTHER', async () => {
    fetchSpy.mockResolvedValue(makeFetchResponse({ json: { TOTAL_COUNT: '0', docs: [] } }));

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('OTHER');
  });

  it('fetch가 throw하면(타임아웃 등) OTHER', async () => {
    fetchSpy.mockRejectedValue(new DOMException('timeout', 'TimeoutError'));

    await expect(service.resolveByIsbn('9788930057000')).resolves.toBe('OTHER');
  });
});
