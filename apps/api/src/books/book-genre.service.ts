import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Genre } from '@repo/db';

import { NLK_SEOJI_TIMEOUT_MS, NLK_SEOJI_URL } from './lib/constants';
import { mapIsbnClassificationToGenre } from './lib/map-isbn-classification-to-genre';
import type { NlkSeojiResponse } from './lib/nlk-seoji-api.types';

// 국립중앙도서관 ISBN 서지정보(부가기호, KDC)로 장르를 추정한다. 조회에 실패해도 책 등록은 막지 않도록 OTHER를 돌려준다.
@Injectable()
export class BookGenreService {
  private readonly logger = new Logger(BookGenreService.name);

  constructor(private readonly configService: ConfigService) {}

  async resolveByIsbn(isbn: string): Promise<Genre> {
    const certKey = this.configService.get<string>('API_NLK_CERT_KEY');
    if (!certKey) {
      this.logger.warn('API_NLK_CERT_KEY is not set; falling back to OTHER genre');
      return 'OTHER';
    }

    const params = new URLSearchParams({
      cert_key: certKey,
      result_style: 'json',
      page_no: '1',
      page_size: '1',
      isbn,
    });

    try {
      const response = await fetch(`${NLK_SEOJI_URL}?${params.toString()}`, {
        signal: AbortSignal.timeout(NLK_SEOJI_TIMEOUT_MS),
      });
      if (!response.ok) {
        this.logger.warn(`NLK seoji lookup failed: ${response.status}`);
        return 'OTHER';
      }

      const data = (await response.json()) as NlkSeojiResponse;
      if (data.ERR_CODE) {
        this.logger.warn(`NLK seoji lookup error: ${data.ERR_CODE} ${data.ERR_MESSAGE ?? ''}`);
        return 'OTHER';
      }

      const doc = data.docs?.[0];
      if (!doc) return 'OTHER';

      const addCode = doc.EA_ADD_CODE || doc.SET_ADD_CODE || '';
      return mapIsbnClassificationToGenre(addCode, doc.KDC ?? '');
    } catch (error) {
      this.logger.warn(`NLK seoji lookup threw: ${String(error)}`);
      return 'OTHER';
    }
  }
}
