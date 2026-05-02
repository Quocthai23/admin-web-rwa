import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { normalizeListResponse } from '../api/responseNormalizer';
import {
  RedemptionRequest,
  RedemptionListResponse,
  UpdateRedemptionPayload,
  CompleteRedemptionResponse,
} from '../../types/api/adminRedemption.types';

/**
 * Quản lý Chuộc lại Tài sản (Redemption)
 * Handles asset redemption requests and completion
 */
export const adminRedemptionService = {
  // GET /admin/redemptions: Danh sách các yêu cầu đổi token lấy tài sản
  list: async (): Promise<RedemptionListResponse> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.ADMIN_REDEMPTIONS.LIST);
    return normalizeListResponse(raw, [], 0);
  },

  // PATCH /admin/redemptions/:id: Cập nhật trạng thái quá trình bàn giao tài sản
  update: async (
    id: string,
    payload: UpdateRedemptionPayload
  ): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_REDEMPTIONS.UPDATE(id),
      payload
    );
  },

  // POST /admin/redemptions/:id/complete: Hoàn tất chuộc tài sản (đốt token)
  complete: async (id: string): Promise<CompleteRedemptionResponse> => {
    return apiRequest.post<CompleteRedemptionResponse>(
      API_ENDPOINTS.ADMIN_REDEMPTIONS.COMPLETE(id)
    );
  },
};
