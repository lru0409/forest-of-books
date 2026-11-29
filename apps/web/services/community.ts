import {
  type ApiResponse,
  type CommunityBook,
  type CommunityUser,
  apiRequest,
  buildQueryString,
} from '@/lib';

function getPopularBooks(limit?: number): Promise<ApiResponse<CommunityBook[]>> {
  return apiRequest(`/community/popular-books?${buildQueryString({ limit })}`);
}

function getPopularUsers(
  limit?: number,
  token?: string | null,
): Promise<ApiResponse<CommunityUser[]>> {
  return apiRequest(`/community/popular-users?${buildQueryString({ limit })}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export default { getPopularBooks, getPopularUsers };
