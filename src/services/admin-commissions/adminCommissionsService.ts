import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import {
  CommissionConfig,
  CommissionConfigListResponse,
  UpdateCommissionConfigPayload,
  DistributeDividendsPayload,
  DistributeDividendsResponse,
} from '../../types/api/adminCommissions.types';

/**
 * Quản lý Hoa hồng & Cổ tức (Commissions & Dividends)
 * Handles commission rates and dividend distributions
 */
export const adminCommissionsService = {
  // GET /commissions/config: Xem cấu hình tỷ lệ hoa hồng
  getConfig: async (): Promise<CommissionConfigListResponse> => {
    return apiRequest.get<CommissionConfigListResponse>(
      API_ENDPOINTS.ADMIN_COMMISSIONS.CONFIG
    );
  },

  // PUT /commissions/config/:eventType: Cập nhật tỷ lệ hoa hồng
  updateConfig: async (
    eventType: string,
    payload: UpdateCommissionConfigPayload
  ): Promise<{ success: boolean }> => {
    return apiRequest.put<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_COMMISSIONS.UPDATE_CONFIG(eventType),
      payload
    );
  },

  // POST /admin/dividends/distribute: Tạo lệnh chia cổ tức
  distributeDividends: async (
    payload: DistributeDividendsPayload
  ): Promise<DistributeDividendsResponse> => {
    return apiRequest.post<DistributeDividendsResponse>(
      API_ENDPOINTS.ADMIN_DIVIDENDS.DISTRIBUTE,
      payload
    );
  },
};
