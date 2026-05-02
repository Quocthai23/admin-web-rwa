import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { normalizeListResponse } from '../api/responseNormalizer';
import {
  KycRequestListResponse,
  ApproveKycPayload,
  RejectKycPayload,
  KycResponse,
} from '../../types/api/adminKyc.types';

export const adminKycService = {
  // GET /kyc/admin/requests: Liệt kê các yêu cầu xác thực tài khoản
  getRequests: async (): Promise<KycRequestListResponse> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.ADMIN_KYC.REQUEST_LIST);
    return normalizeListResponse(raw, [], 0);
  },

  // PATCH /kyc/admin/:userId/approve: Duyệt hồ sơ KYC
  approve: async (
    userId: string,
    payload?: ApproveKycPayload
  ): Promise<KycResponse> => {
    return apiRequest.patch<KycResponse>(
      API_ENDPOINTS.ADMIN_KYC.APPROVE(userId),
      payload || {}
    );
  },

  // PATCH /kyc/admin/:userId/reject: Từ chối hồ sơ KYC
  reject: async (
    userId: string,
    payload: RejectKycPayload
  ): Promise<KycResponse> => {
    return apiRequest.patch<KycResponse>(
      API_ENDPOINTS.ADMIN_KYC.REJECT(userId),
      payload
    );
  },
};
