import { type ApiResponse, type UserBadges, apiRequest } from '@/lib';

function getUserBadges(userId: string): Promise<ApiResponse<UserBadges>> {
  return apiRequest(`/users/${userId}/badges`);
}

// badgeCode가 null이면 대표 뱃지 해제
function selectBadge(badgeCode: string | null, token: string): Promise<ApiResponse> {
  return apiRequest('/users/me/badge', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: { badgeCode },
  });
}

export default { getUserBadges, selectBadge };
