/* eslint-disable */

/**
 * API Client
 * Axios instance with request/response interceptors for authentication and error handling
 */

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { tokenStorage } from '../auth/tokenStorage';
import { ApiErrorResponse } from '../../types/api/generic';

// DEBUG: Module loaded
console.log('[API Client] Module loaded!');

// API Configuration
const BACKEND_HOST =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ||
  '/api';
const API_BASE_PATH = import.meta.env.VITE_API_BASE_PATH || '';
const NORMALIZED_API_BASE_PATH = API_BASE_PATH
  ? API_BASE_PATH.startsWith('/')
    ? API_BASE_PATH
    : `/${API_BASE_PATH}`
  : '';
const API_BASE_URL = BACKEND_HOST.endsWith(NORMALIZED_API_BASE_PATH)
  ? BACKEND_HOST
  : `${BACKEND_HOST}${NORMALIZED_API_BASE_PATH}`;

console.log('[API Client] Configuration:', {
  BACKEND_HOST,
  API_BASE_PATH: NORMALIZED_API_BASE_PATH,
  API_BASE_URL,
});

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('[API Client] Axios instance created');

/**
 * Request Interceptor
 * - Checks dataMode to route to mock or real API
 * - Adds authorization token to all requests
 */
console.log('[API Client] Setting up request interceptor...');

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log('[API Client] ===== INTERCEPTOR CALLED =====');
    console.log('[API Client] Request URL:', config.url);
    console.log('[API Client] Request Method:', config.method);

    // Always use live backend mode.
    const token = tokenStorage.getAccessToken();

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(
        `[API Request - Live Mode] ${config.method?.toUpperCase()} ${
          config.url
        }`,
        {
          params: config.params,
          data: config.data,
          hasToken: !!token,
          tokenPreview: token ? `${token.substring(0, 20)}...` : 'NO TOKEN',
        }
      );
    }

    return config;
  },
  (error: AxiosError) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles responses and errors globally
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const payload = response.data as
      | {
          success?: boolean;
          code?: string;
          errors?: unknown;
          message?: string;
        }
      | undefined;

    // Some backend endpoints return business errors with HTTP 200.
    // Normalize those payloads to rejected promises so callers handle them in catch.
    if (payload && payload.success === false) {
      const authErrorCodes = new Set([
        'token-not-found',
        'invalid-token',
        'token-expired',
        'unauthorized',
        'session-expired',
        'session-revoked',
      ]);

      if (payload.code && authErrorCodes.has(payload.code)) {
        tokenStorage.clearAuth();
        if (
          typeof window !== 'undefined' &&
          window.location.pathname !== '/auth/signin'
        ) {
          window.location.href = '/auth/signin';
        }
      }

      const errorMessage =
        payload.message ||
        (typeof payload.errors === 'string' ? payload.errors : undefined) ||
        payload.code ||
        'Business error response from API';

      return Promise.reject(
        new AxiosError(
          errorMessage,
          undefined,
          response.config,
          response.request,
          response
        )
      );
    }

    // Log response in development
    if (import.meta.env.DEV) {
      console.log(
        `[API Response] ${response.config.method?.toUpperCase()} ${
          response.config.url
        }`,
        response.data
      );
    }

    return response;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    // Log error in development
    if (import.meta.env.DEV) {
      console.error('[API Response Error]', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        url: error.config?.url,
      });
    }

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = tokenStorage.getRefreshToken();

        if (!refreshToken) {
          // No refresh token, logout user
          tokenStorage.clearAuth();
          window.location.href = '/auth/signin';
          return Promise.reject(error);
        }

        // Try to refresh token
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const refreshPayload =
          response.data &&
          typeof response.data === 'object' &&
          'data' in response.data &&
          (response.data as { data?: unknown }).data
            ? (
                response.data as {
                  data: { accessToken: string; refreshToken: string };
                }
              ).data
            : (response.data as { accessToken: string; refreshToken: string });

        const businessError =
          response.data &&
          typeof response.data === 'object' &&
          'success' in response.data &&
          (response.data as { success?: boolean }).success === false;

        if (businessError) {
          throw new Error(
            ((response.data as { errors?: unknown; code?: string })
              .errors as string) ||
              (response.data as { code?: string }).code ||
              'Refresh token failed'
          );
        }

        const { accessToken, refreshToken: newRefreshToken } = refreshPayload;

        if (
          !accessToken ||
          typeof accessToken !== 'string' ||
          accessToken === 'undefined' ||
          !newRefreshToken ||
          typeof newRefreshToken !== 'string' ||
          newRefreshToken === 'undefined'
        ) {
          throw new Error('Refresh token payload is invalid');
        }

        // Store new tokens
        tokenStorage.setTokens(accessToken, newRefreshToken);

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        console.error('[Token Refresh Failed]', refreshError);
        tokenStorage.clearAuth();
        window.location.href = '/auth/signin';
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error(
        '[Access Denied] You do not have permission to access this resource'
      );
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error('[Not Found] The requested resource was not found');
    }

    // Handle 500 Internal Server Error
    if (error.response?.status === 500) {
      console.error('[Server Error] An internal server error occurred');
    }

    return Promise.reject(error);
  }
);

/**
 * Helper function to handle API errors consistently
 */
export const handleApiError = (error: unknown): ApiErrorResponse => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    const errorData = axiosError.response?.data as
      | { message?: string; errors?: unknown; code?: string }
      | undefined;
    const errorsText =
      typeof errorData?.errors === 'string'
        ? errorData.errors
        : Array.isArray(errorData?.errors)
          ? errorData?.errors
              .map((item) =>
                typeof item === 'object' && item && 'message' in item
                  ? String((item as { message?: unknown }).message)
                  : String(item)
              )
              .join('; ')
          : undefined;

    return {
      success: false,
      message:
        errorData?.message ||
        errorsText ||
        errorData?.code ||
        axiosError.message ||
        'An unexpected error occurred',
      errors: axiosError.response?.data?.errors,
      statusCode: axiosError.response?.status,
    };
  }

  return {
    success: false,
    message: 'An unexpected error occurred',
    statusCode: 500,
  };
};

/**
 * Type-safe API request wrapper
 */
export const apiRequest = {
  get: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    console.log('[apiRequest.get] Called with URL:', url);
    return apiClient.get<T>(url, config).then((response) => response.data);
  },

  post: <T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    console.log('[apiRequest.post] Called with URL:', url);
    return apiClient
      .post<T>(url, data, config)
      .then((response) => response.data);
  },

  put: <T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    console.log('[apiRequest.put] Called with URL:', url);
    return apiClient
      .put<T>(url, data, config)
      .then((response) => response.data);
  },

  patch: <T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    console.log('[apiRequest.patch] Called with URL:', url);
    return apiClient
      .patch<T>(url, data, config)
      .then((response) => response.data);
  },

  delete: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    console.log('[apiRequest.delete] Called with URL:', url);
    return apiClient.delete<T>(url, config).then((response) => response.data);
  },
};

console.log('[API Client] apiRequest wrapper exported');

export default apiClient;
