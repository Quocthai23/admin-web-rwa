/**
 * Admin Onboarding API Types
 */

export interface AdminOnboardingRequest {
  id: string;
  assetName: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface AdminOnboardingListResponse {
  data: AdminOnboardingRequest[];
  total: number;
  page: number;
}

export interface UpdateOnboardingStatusPayload {
  status: 'approved' | 'rejected' | 'pending';
  reason?: string;
}

export interface TokenizePayload {
  amount: number;
}

export interface TokenizeResponse {
  success: boolean;
  transactionId: string;
}
