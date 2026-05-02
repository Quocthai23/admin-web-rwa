/**
 * Admin Redemptions API Types
 */

export interface RedemptionRequest {
  id: string;
  userId: string;
  assetId: string;
  tokenAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
}

export interface RedemptionListResponse {
  data: RedemptionRequest[];
  total: number;
  page: number;
}

export interface UpdateRedemptionPayload {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  notes?: string;
}

export interface CompleteRedemptionResponse {
  success: boolean;
  transactionId: string;
  tokensBurned: number;
}
