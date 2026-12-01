import { type ApiResponse, type BookmarkPage, apiRequest, buildQueryString } from '@/lib';

interface BookmarkListOptions {
  cursor?: string;
  limit?: number;
}

function getMyBookmarks(
  { cursor, limit }: BookmarkListOptions = {},
  token: string,
): Promise<ApiResponse<BookmarkPage>> {
  return apiRequest(`/users/me/bookmarks?${buildQueryString({ cursor, limit })}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export default { getMyBookmarks };
