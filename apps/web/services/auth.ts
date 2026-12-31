import { type Genre, type ApiResponse, apiRequest } from '@/lib';

function sendSignupCode(email: string): Promise<ApiResponse<{ verificationId: string }>> {
  return apiRequest('/auth/email-verifications', {
    method: 'POST',
    body: { email },
  });
}

interface EmailVerificationCodeMismatchData {
  attemptCount: number;
  maxAttempts: number;
}

function verifySignupCode(
  email: string,
  verificationId: string,
  code: string,
): Promise<ApiResponse<undefined, EmailVerificationCodeMismatchData>> {
  return apiRequest('/auth/email-verifications/verify', {
    method: 'POST',
    body: { email, verificationId, code },
  });
}

function checkNickname(nickname: string): Promise<ApiResponse<{ available: boolean }>> {
  return apiRequest(`/auth/check-nickname?nickname=${encodeURIComponent(nickname)}`);
}

function uploadProfileImage(formData: FormData): Promise<ApiResponse<{ url: string }>> {
  return apiRequest('/upload/profile-image', {
    method: 'POST',
    body: formData,
  });
}

interface SocialRegisterPayload {
  nickname: string;
  bio: string;
  profileImageUrl: string;
  preferredGenres: Genre[];
}

function socialRegister(payload: SocialRegisterPayload): Promise<ApiResponse<{ token: string }>> {
  return apiRequest('/auth/social/register', {
    method: 'POST',
    credentials: 'include',
    body: payload,
  });
}

interface RegisterPayload {
  email: string;
  emailVerificationId: string;
  emailVerificationCode: string;
  password: string;
  nickname: string;
  bio: string;
  profileImageUrl: string;
  preferredGenres: Genre[];
}

function generalRegister(payload: RegisterPayload): Promise<ApiResponse<{ token: string }>> {
  return apiRequest('/auth/register', {
    method: 'POST',
    credentials: 'include',
    body: payload,
  });
}

function login(email: string, password: string): Promise<ApiResponse<{ token: string }>> {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

function sendPasswordResetCode(email: string): Promise<ApiResponse<{ verificationId: string }>> {
  return apiRequest('/auth/password-resets', {
    method: 'POST',
    body: { email },
  });
}

interface ResetPasswordPayload {
  email: string;
  verificationId: string;
  code: string;
  newPassword: string;
}

function resetPassword(
  payload: ResetPasswordPayload,
): Promise<ApiResponse<undefined, EmailVerificationCodeMismatchData>> {
  return apiRequest('/auth/password-resets/confirm', {
    method: 'POST',
    body: payload,
  });
}

export default {
  socialRegister,
  generalRegister,
  checkNickname,
  sendSignupCode,
  verifySignupCode,
  uploadProfileImage,
  login,
  sendPasswordResetCode,
  resetPassword,
};
