import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { normalizeListResponse } from '../api/responseNormalizer';
import {
  AdminUsersListQuery,
  AdminUsersListResponse,
} from '../../types/api/adminUser.types';

const buildListQuery = (query: AdminUsersListQuery = {}): string => {
  const params = new URLSearchParams();

  if (typeof query.take === 'number') params.set('take', String(query.take));
  if (typeof query.skip === 'number') params.set('skip', String(query.skip));
  if (typeof query.status === 'number')
    params.set('status', String(query.status));
  if (query.email) params.set('email', query.email);

  return params.toString();
};

export const adminUserService = {
  list: async (
    query: AdminUsersListQuery = {}
  ): Promise<AdminUsersListResponse> => {
    const qs = buildListQuery(query);
    const endpoint = qs
      ? `${API_ENDPOINTS.ADMIN_USERS.LIST}?${qs}`
      : API_ENDPOINTS.ADMIN_USERS.LIST;

    const raw = await apiRequest.get<unknown>(endpoint);

      return normalizeListResponse(raw, [], 0);
  },

  updateStatus: async (
    id: string,
    status: 0 | 1 | 2 | 3
  ): Promise<{ success: boolean }> => {
    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.ADMIN_USERS.UPDATE_STATUS(id),
      { status }
    );
  },
};
