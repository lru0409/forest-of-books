import {
  type ApiResponse,
  type FeedTab,
  type PostWithBookPage,
  apiRequest,
  buildQueryString,
} from '@/lib';

interface FeedOptions {
  cursor?: string;
  limit?: number;
}

function getFeed(
  tab: FeedTab,
  { cursor, limit }: FeedOptions = {},
  token?: string | null,
): Promise<ApiResponse<PostWithBookPage>> {
  return apiRequest(`/feed?${buildQueryString({ tab, cursor, limit })}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export default { getFeed };
