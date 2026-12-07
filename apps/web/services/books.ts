import {
  type ApiResponse,
  type SearchBook,
  type BookDetail,
  type PostPage,
  apiRequest,
  buildQueryString,
} from '@/lib';

interface SearchBooksData {
  total: number;
  items: SearchBook[];
}

function searchBooks(query: string, page = 1, limit = 10): Promise<ApiResponse<SearchBooksData>> {
  const params = new URLSearchParams({
    query,
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<SearchBooksData>(`/books/search?${params.toString()}`);
}

function getBookDetail(bookId: string, token?: string | null): Promise<ApiResponse<BookDetail>> {
  return apiRequest(`/books/${bookId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

interface BookNotesOptions {
  cursor?: string;
  limit?: number;
}

function getBookNotes(
  bookId: string,
  { cursor, limit }: BookNotesOptions = {},
  token?: string | null,
): Promise<ApiResponse<PostPage>> {
  return apiRequest(`/books/${bookId}/notes?${buildQueryString({ cursor, limit })}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export default {
  searchBooks,
  getBookDetail,
  getBookNotes,
};
