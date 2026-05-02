/**
 * Admin Commissions & Dividends API Types
 */

export interface CommissionConfig {
  eventType: string;
  rate: number;
  description?: string;
}

export interface CommissionConfigListResponse {
  data: CommissionConfig[];
  total: number;
}

export interface UpdateCommissionConfigPayload {
  rate: number;
  description?: string;
}

export interface DistributeDividendsPayload {
  assetId: string;
  amount: number;
  distributionDate: string;
}

export interface DistributeDividendsResponse {
  success: boolean;
  distributionId: string;
  distributedAmount: number;
}
