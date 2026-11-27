import { type ApiResponse, type FeedPage, type FeedTab, apiRequest, buildQueryString } from '@/lib';

interface FeedOptions {
  cursor?: string;
  limit?: number;
}

function getFeed(
  tab: FeedTab,
  { cursor, limit }: FeedOptions = {},
  token?: string | null,
): Promise<ApiResponse<FeedPage>> {
  return apiRequest(`/feed?${buildQueryString({ tab, cursor, limit })}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export default { getFeed };
