import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { normalizeListResponse } from '../api/responseNormalizer';
import {
  AdminAssetsListResponse,
  AdminAssetsReloadResponse,
  UpsertAdminAssetPayload,
} from '../../types/api/adminAsset.types';

export const adminAssetsService = {
  // GET /admin/assets: Lấy danh sách tài sản
  list: async (): Promise<AdminAssetsListResponse> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.ADMIN_ASSETS.LIST);
    return normalizeListResponse(raw, [], 0);
  },

  // POST /admin/assets: Tạo tài sản mới
  create: async (payload: UpsertAdminAssetPayload): Promise<{ success: boolean }> => {
    return apiRequest.post<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_ASSETS.CREATE,
      payload
    );
  },

  // PATCH /admin/assets/:id: Cập nhật cấu hình tài sản
  update: async (
    id: string,
    payload: UpsertAdminAssetPayload
  ): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_ASSETS.UPDATE(id),
      payload
    );
  },

  // PATCH /admin/assets/:id/approve: Duyệt và kích hoạt tài sản
  approve: async (id: string): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_ASSETS.APPROVE(id)
    );
  },

  // POST /admin/assets/config/reload: Tải lại cấu hình tài sản
  reloadConfig: async (): Promise<AdminAssetsReloadResponse> => {
    return apiRequest.post<AdminAssetsReloadResponse>(
      API_ENDPOINTS.ADMIN_ASSETS.RELOAD_CONFIG
    );
  },

  // PATCH /admin/assets/:id/onboarding/review: Review quá trình đưa tài sản lên hệ thống
  reviewOnboarding: async (id: string): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_ASSETS.ONBOARDING_REVIEW(id)
    );
  },
};
