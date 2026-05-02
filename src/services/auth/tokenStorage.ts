/**
 * Token Storage Utility
 * Manages storage and retrieval of authentication tokens
 */

const TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';

export const tokenStorage = {
  sanitizeToken: (token: string | null): string | null => {
    if (!token) {
      return null;
    }

    const normalized = token.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') {
      return null;
    }

    return normalized;
  },

  /**
   * Store access token
   */
  setAccessToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  /**
   * Get access token
   */
  getAccessToken: (): string | null => {
    return tokenStorage.sanitizeToken(localStorage.getItem(TOKEN_KEY));
  },

  /**
   * Store refresh token
   */
  setRefreshToken: (token: string): void => {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  /**
   * Get refresh token
   */
  getRefreshToken: (): string | null => {
    return tokenStorage.sanitizeToken(localStorage.getItem(REFRESH_TOKEN_KEY));
  },

  /**
   * Store both access and refresh tokens
   */
  setTokens: (accessToken: string, refreshToken: string): void => {
    tokenStorage.setAccessToken(accessToken);
    tokenStorage.setRefreshToken(refreshToken);
  },

  /**
   * Store user profile data
   */
  setUser: (user: unknown): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Get user profile data
   */
  getUser: <T = unknown>(): T | null => {
    const user = localStorage.getItem(USER_KEY);
    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user) as T;
    } catch {
      return null;
    }
  },

  /**
   * Clear all authentication data
   */
  clearAuth: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Check if user is authenticated (has valid token)
   */
  isAuthenticated: (): boolean => {
    return !!tokenStorage.getAccessToken();
  },
};
