import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import {
  SweepFundsPayload,
  SweepFundsResponse,
  TransactionHistoryParams,
  TransactionHistoryResponse,
  UpdateWithdrawTransactionStatusPayload,
  UpdateWithdrawTransactionStatusResponse,
} from '../../types/api/adminPayment.types';

export const adminPaymentService = {
  // GET /admin/transaction: Xem toàn bộ lịch sử giao dịch
  getTransactionHistories: async (
    params?: TransactionHistoryParams
  ): Promise<TransactionHistoryResponse> => {
    return apiRequest.get<TransactionHistoryResponse>(
      API_ENDPOINTS.ADMIN_PAYMENT.TRANSACTION_LIST,
      { params }
    );
  },

  // PATCH /admin/withdraw/:transactionId/status: Duyệt hoặc từ chối rút tiền
  updateWithdrawTransactionStatus: async (
    transactionId: string,
    payload: UpdateWithdrawTransactionStatusPayload
  ): Promise<UpdateWithdrawTransactionStatusResponse> => {
    return apiRequest.patch<UpdateWithdrawTransactionStatusResponse>(
      API_ENDPOINTS.ADMIN_PAYMENT.UPDATE_WITHDRAW_STATUS(transactionId),
      payload
    );
  },

  // POST /admin/sweep-funds: Gom tiền từ ví người dùng về Master Wallet
  sweepFunds: async (
    payload: SweepFundsPayload
  ): Promise<SweepFundsResponse> => {
    return apiRequest.post<SweepFundsResponse>(
      API_ENDPOINTS.ADMIN_PAYMENT.SWEEP_FUNDS,
      payload
    );
  },
};
