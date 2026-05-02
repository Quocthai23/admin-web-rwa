/**
 * Admin KYC API Types
 */

export interface KycRequest {
  id: string;
  userId: string;
  userName: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface KycRequestListResponse {
  data: KycRequest[];
  total: number;
  page: number;
}

export interface ApproveKycPayload {
  approvalNotes?: string;
}

export interface RejectKycPayload {
  reason: string;
}

export interface KycResponse {
  success: boolean;
  message?: string;
}
