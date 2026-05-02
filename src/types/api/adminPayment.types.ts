export type SupportedPaymentChainId = '97' | '11155111';

export interface SweepFundsPayload {
  chainId: SupportedPaymentChainId;
  destinationWallet?: string;
  privateKey: string;
}

export interface SweepFundsResponse {
  chainId: string;
  destinationWallet: string;
  totalSwept: string;
  lastSweptTransactionId: string;
}

// Transaction types
export enum TransactionType {
  DEPOSIT = 0,
  WITHDRAW = 1,
}

export enum TransactionStatus {
  PENDING = 0,
  APPROVED = 1,
  PROCESSING = 2,
  COMPLETED = 3,
  FAILED = 4,
  REJECTED = 5,
  CANCELLED = 6,
}

export enum TransactionMethod {
  FIAT = 0,
  CRYPTO = 1,
}

export interface WithdrawalMetadata {
  address?: string;
  chainId?: string;
  transactionHash?: string;
  rejectedReason?: string;
}

export interface Transaction {
  id: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
  accountId: string;
  type: TransactionType | number;
  status: TransactionStatus | number;
  method: TransactionMethod | number;
  netAmount: string;
  feeAmount?: string;
  grossAmount?: string;
  withdrawalMetadata?: WithdrawalMetadata | null;
  completedAt?: string;
}

export interface TransactionHistoryParams {
  take?: number;
  skip?: number;
  accountId?: string;
  startDate?: string;
  endDate?: string;
  status?: TransactionStatus | number;
  type?: TransactionType | number;
  method?: TransactionMethod | number;
}

export interface TransactionHistoryResponse {
  data: Transaction[];
  total: number;
}

export interface UpdateWithdrawTransactionStatusPayload {
  status: TransactionStatus.COMPLETED | TransactionStatus.REJECTED;
  transactionHash?: string;
  rejectedReason?: string;
  idempotencyKey: string;
}

export interface UpdateWithdrawTransactionStatusResponse {
  success?: boolean;
  message?: string;
}
