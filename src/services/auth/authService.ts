/**
 * Authentication Service
 * Uses real backend API calls
 */

import { ApiResponseOfObject } from '../../types/api/generic.ts';
import {
  ChangePasswordRequestDto,
  LoginDto,
  LoginResponse,
  RefreshTokenResponse,
  RegisterDto,
  ResetPasswordRequestDto,
} from '../../types/api/auth.types';
import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { tokenStorage } from './tokenStorage';
import { UserProfileDto } from '../../types/api/auth.types';

const unwrapData = <T>(response: unknown): T => {
  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    (response as { data?: unknown }).data !== undefined
  ) {
    return (response as { data: T }).data;
  }

  return response as T;
};

const normalizeUser = (value: unknown, fallbackEmail = ''): UserProfileDto => {
  const source =
    value && typeof value === 'object'
      ? (value as Record<string, unknown>)
      : {};

  const username =
    (source.username as string | undefined) ||
    (source.userName as string | undefined) ||
    '';

  const firstName =
    (source.firstName as string | undefined) ||
    username.split(' ')[0] ||
    undefined;
  const lastName =
    (source.lastName as string | undefined) ||
    (username.includes(' ')
      ? username.split(' ').slice(1).join(' ')
      : undefined);

  return {
    id: (source.id as string | undefined) || '',
    email: (source.email as string | undefined) || fallbackEmail,
    firstName,
    lastName,
    phoneNumber: (source.phoneNumber as string | undefined) || undefined,
    avatarUrl:
      (source.avatarUrl as string | undefined) ||
      (source.avatar as string | undefined) ||
      undefined,
    roles: Array.isArray(source.roles) ? (source.roles as string[]) : [],
    createdAt:
      (source.createdAt as string | undefined) || new Date().toISOString(),
    updatedAt: (source.updatedAt as string | undefined) || undefined,
  };
};

export const authService = {
  /**
   * Login with email and password
   */
  login: async (credentials: LoginDto): Promise<LoginResponse> => {
    const raw = await apiRequest.post<unknown>(API_ENDPOINTS.AUTH.LOGIN, {
      email: credentials.email,
      password: credentials.password,
    });

    const data = unwrapData<Partial<LoginResponse> & Record<string, unknown>>(
      raw
    );

    const token =
      (data.token as string | undefined) ||
      (data.accessToken as string | undefined) ||
      '';
    const refreshToken = (data.refreshToken as string | undefined) || token;
    const user = normalizeUser(
      (data.user as Record<string, unknown> | undefined) ||
        tokenStorage.getUser<UserProfileDto>(),
      credentials.email
    );

    const response: LoginResponse = {
      token,
      refreshToken,
      tokenType: (data.tokenType as string | undefined) || 'Bearer',
      expiresIn: (data.expiresIn as number | undefined) || 3600,
      user,
    };

    // Backend may return challenge_required (MFA flow) without access token.
    // Do not create a local session when token is missing.
    if (!response.token) {
      tokenStorage.clearAuth();

      const challengeStatus =
        (data.status as string | undefined) === 'challenge_required';

      if (challengeStatus) {
        throw new Error(
          'Tai khoan yeu cau MFA/challenge. Luong nay chua duoc cau hinh tren admin-web.'
        );
      }

      throw new Error('Dang nhap that bai: backend khong tra ve access token.');
    }

    // Store tokens and user data
    tokenStorage.setTokens(response.token, response.refreshToken);
    tokenStorage.setUser(response.user);

    console.log('[Auth Service] Login successful:', response.user?.email);

    return response;
  },

  /**
   * Register a new user
   */
  register: async (userData: RegisterDto): Promise<ApiResponseOfObject> => {
    return apiRequest.post<ApiResponseOfObject>(
      API_ENDPOINTS.AUTH.REGISTER,
      userData
    );
  },

  /**
   * Logout current user
   */
  logout: async (): Promise<void> => {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken) {
        await apiRequest.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
      }
    } finally {
      tokenStorage.clearAuth();
    }
  },

  /**
   * Refresh access token
   */
  refreshToken: async (): Promise<RefreshTokenResponse> => {
    const refreshToken = tokenStorage.getRefreshToken();
    const raw = await apiRequest.post<unknown>(
      API_ENDPOINTS.AUTH.REFRESH_TOKEN,
      {
        refreshToken,
      }
    );

    const data = unwrapData<RefreshTokenResponse>(raw);

    tokenStorage.setTokens(data.accessToken, data.refreshToken);

    return data;
  },

  /**
   * Fetch current user profile from backend
   */
  getProfile: async (): Promise<UserProfileDto> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.PROFILE.GET);
    const data = unwrapData<unknown>(raw);
    const storedUser = tokenStorage.getUser<UserProfileDto>();
    const normalized = normalizeUser(data, storedUser?.email || '');
    tokenStorage.setUser(normalized);
    return normalized;
  },

  /**
   * Request password reset email
   */
  forgotPassword: async (email: string): Promise<ApiResponseOfObject> => {
    return apiRequest.post<ApiResponseOfObject>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      { email }
    );
  },

  /**
   * Reset password with token
   */
  resetPassword: async (
    data: ResetPasswordRequestDto
  ): Promise<ApiResponseOfObject> => {
    return apiRequest.post<ApiResponseOfObject>(
      API_ENDPOINTS.AUTH.RESET_PASSWORD,
      data
    );
  },

  /**
   * Change password for authenticated user
   */
  changePassword: async (
    data: ChangePasswordRequestDto
  ): Promise<ApiResponseOfObject> => {
    return apiRequest.post<ApiResponseOfObject>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      data
    );
  },

  /**
   * Get current user from storage
   */
  getCurrentUser: (): UserProfileDto | null => {
    return tokenStorage.getUser<UserProfileDto>();
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return tokenStorage.isAuthenticated();
  },
};
