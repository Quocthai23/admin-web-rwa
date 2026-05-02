export type AdminUserStatus = 0 | 1 | 2 | 3;

export interface AdminUser {
  id: string;
  email: string;
  username: string;
  referenceCode: string;
  status: number | string;
  avatar: string | null;
  gender: string | null;
  createdAt: string;
  referenceId: string | null;
}

export interface AdminUsersListQuery {
  take?: number;
  skip?: number;
  status?: AdminUserStatus;
  email?: string;
}

export interface AdminUsersListResponse {
  data: AdminUser[];
  total: number;
}
