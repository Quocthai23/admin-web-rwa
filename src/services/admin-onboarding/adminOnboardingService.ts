import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { normalizeListResponse } from '../api/responseNormalizer';
import {
  AdminOnboardingListResponse,
  AdminOnboardingRequest,
  UpdateOnboardingStatusPayload,
  TokenizePayload,
  TokenizeResponse,
} from '../../types/api/adminOnboarding.types';

/**
 * Quản lý Tiếp nhận Tài sản (Assets Onboarding)
 * Handles asset onboarding requests from users
 */
export const adminOnboardingService = {
  // GET /admin/onboarding: Liệt kê các yêu cầu đưa tài sản lên sàn
  list: async (): Promise<AdminOnboardingListResponse> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.ADMIN_ONBOARDING.LIST);
    return normalizeListResponse(raw, [], 0);
  },

  // PATCH /admin/onboarding/:id/status: Cập nhật trạng thái duyệt
  updateStatus: async (
    id: string,
    payload: UpdateOnboardingStatusPayload
  ): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_ONBOARDING.UPDATE_STATUS(id),
      payload
    );
  },

  // POST /admin/onboarding/:id/tokenize: Thực hiện đúc (mint) token
  tokenize: async (
    id: string,
    payload: TokenizePayload
  ): Promise<TokenizeResponse> => {
    return apiRequest.post<TokenizeResponse>(
      API_ENDPOINTS.ADMIN_ONBOARDING.TOKENIZE(id),
      payload
    );
  },
};
