import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { PostItemsService, postEntryInclude } from 'src/community/posts/post-items.service';
import { toDateOnly } from 'src/common/date/date';
import { PrismaService } from 'src/prisma/prisma.service';

import { KAKAO_BOOK_SEARCH_MAX_PAGE, KAKAO_BOOK_SEARCH_URL } from './lib/constants';
import type { KakaoBookSearchResponse } from './lib/kakao-book-api.types';
import { BookDetailResponseDto } from './dto/book-detail-response.dto';
import { SearchBookItemDto, SearchBooksResponseDto } from './dto/search-book-response.dto';

@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly postItemsService: PostItemsService,
  ) {}

  async search(query: string, page = 1, limit = 10): Promise<SearchBooksResponseDto> {
    const restKey = this.configService.get<string>('API_KAKAO_REST_KEY');
    if (!restKey) {
      throw new InternalServerErrorException('도서 검색 기능을 사용할 수 없습니다.');
    }

    const params = new URLSearchParams({
      query,
      page: String(page),
      size: String(limit),
    });

    const response = await fetch(`${KAKAO_BOOK_SEARCH_URL}?${params.toString()}`, {
      headers: { Authorization: `KakaoAK ${restKey}` },
    });

    if (!response.ok) {
      this.logger.error(`Kakao book search failed: ${response.status}`);
      throw new InternalServerErrorException('도서 검색에 실패했습니다.');
    }

    const data = (await response.json()) as KakaoBookSearchResponse;

    const items: SearchBookItemDto[] = data.documents.map((doc) => {
      // 카카오 isbn은 "ISBN10 ISBN13" 형태라 13자리를 우선 고른다
      const isbnCandidates = doc.isbn.split(' ').filter(Boolean);
      const isbn = isbnCandidates.find((value) => value.length === 13) ?? isbnCandidates[0] ?? '';
      return {
        id: isbn || doc.url,
        title: doc.title,
        author: doc.authors.join(', '),
        ...(doc.publisher && { publisher: doc.publisher }),
        ...(isbn && { isbn }),
        ...(doc.thumbnail && { coverUrl: doc.thumbnail }),
        ...(doc.contents && { description: doc.contents }),
        ...(doc.url && { sourceUrl: doc.url }),
        ...(doc.datetime && { publishedAt: doc.datetime.slice(0, 10) }),
      };
    });

    // 카카오는 page를 최대 50까지만 허용하므로, 웹이 더 불러올 수 있는 범위까지만 total로 알려준다
    const total = data.meta.is_end
      ? (page - 1) * limit + items.length
      : Math.min(data.meta.pageable_count, KAKAO_BOOK_SEARCH_MAX_PAGE * limit);

    return { total, items };
  }

  async findOne(bookId: string, viewerId?: string): Promise<BookDetailResponseDto> {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException('책을 찾을 수 없습니다.');

    const publicWhere = { bookId, isPublic: true };
    const [publicNoteCount, ratingStats, readingCount, completedCount, myEntry] = await Promise.all(
      [
        this.prisma.libraryEntry.count({ where: publicWhere }),
        this.prisma.libraryEntry.aggregate({
          where: { ...publicWhere, rating: { not: null } },
          _avg: { rating: true },
        }),
        this.prisma.libraryEntry.count({ where: { bookId, status: 'READING' } }),
        this.prisma.libraryEntry.count({ where: { bookId, status: 'COMPLETED' } }),
        viewerId
          ? this.prisma.libraryEntry.findUnique({
              where: { userId_bookId: { userId: viewerId, bookId } },
              select: { id: true, isPublic: true },
            })
          : null,
      ],
    );

    const myPublicEntry = myEntry?.isPublic
      ? await this.prisma.libraryEntry.findUnique({
          where: { id: myEntry.id },
          include: postEntryInclude,
        })
      : null;
    const [myPost] = myPublicEntry
      ? await this.postItemsService.toPostItems([myPublicEntry], viewerId)
      : [];

    const average = ratingStats._avg.rating;
    return {
      id: book.id,
      title: book.title,
      author: book.author,
      genre: book.genre,
      publisher: book.publisher,
      coverUrl: book.coverUrl,
      description: book.description,
      sourceUrl: book.sourceUrl,
      publishedAt: toDateOnly(book.publishedAt),
      publicNoteCount,
      averageRating: average === null ? null : Math.round(average * 10) / 10,
      readingCount,
      completedCount,
      myLibraryEntryId: myEntry?.id ?? null,
      myPost: myPost ?? null,
    };
  }
}
