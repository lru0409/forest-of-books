import { type ApiResponse, apiRequest } from '@/lib';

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

export default { like, unlike };
