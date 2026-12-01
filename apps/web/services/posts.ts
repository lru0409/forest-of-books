import { type ApiResponse, type PostDetail, apiRequest } from '@/lib';

function getPost(entryId: string, token?: string | null): Promise<ApiResponse<PostDetail>> {
  return apiRequest(`/posts/${entryId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

function like(entryId: string, token: string): Promise<ApiResponse> {
  return apiRequest(`/posts/${entryId}/like`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  });
}

function unlike(entryId: string, token: string): Promise<ApiResponse> {
  return apiRequest(`/posts/${entryId}/like`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

function bookmark(entryId: string, token: string): Promise<ApiResponse> {
  return apiRequest(`/posts/${entryId}/bookmark`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  });
}

function unbookmark(entryId: string, token: string): Promise<ApiResponse> {
  return apiRequest(`/posts/${entryId}/bookmark`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

function recordView(entryId: string, token?: string | null): Promise<ApiResponse> {
  return apiRequest(`/posts/${entryId}/view`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export default { getPost, like, unlike, bookmark, unbookmark, recordView };
