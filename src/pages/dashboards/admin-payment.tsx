import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Col,
  Descriptions,
  Flex,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { Helmet } from 'react-helmet-async';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import { adminPaymentService } from '../../services/admin-payment/adminPaymentService';
import { SUPPORTED_CHAINS, DEFAULT_CHAIN_ID } from '../../constants';
import {
  SupportedPaymentChainId,
  SweepFundsResponse,
  Transaction,
  TransactionHistoryParams,
  TransactionHistoryResponse,
  TransactionStatus,
  TransactionType,
  TransactionMethod,
} from '../../types/api/adminPayment.types';

const TRANSACTION_TYPE_META: Record<
  TransactionType | number,
  { label: string; color: string }
> = {
  0: { label: 'DEPOSIT', color: 'green' },
  1: { label: 'WITHDRAW', color: 'red' },
};

const TRANSACTION_STATUS_META: Record<
  TransactionStatus | number,
  { label: string; color: string }
> = {
  0: { label: 'PENDING', color: 'gold' },
  1: { label: 'APPROVED', color: 'blue' },
  2: { label: 'PROCESSING', color: 'blue' },
  3: { label: 'COMPLETED', color: 'green' },
  4: { label: 'FAILED', color: 'red' },
  5: { label: 'REJECTED', color: 'red' },
  6: { label: 'CANCELLED', color: 'orange' },
};

const TRANSACTION_METHOD_META: Record<
  TransactionMethod | number,
  { label: string; color: string }
> = {
  0: { label: 'FIAT', color: 'purple' },
  1: { label: 'CRYPTO', color: 'orange' },
};

const toNumeric = (value: number | string): number =>
  typeof value === 'string' ? Number(value) : value;

const formatDate = (value: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const formatAmount = (value: string): string => {
  if (!value) return '-';
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return num.toLocaleString('en-US', { maximumFractionDigits: 4 });
};

const createIdempotencyKey = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback UUID v4 generator
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const AdminPaymentDashboardPage = () => {
  // Sweep funds state
  const [chainId, setChainId] = useState<SupportedPaymentChainId>(
    DEFAULT_CHAIN_ID as SupportedPaymentChainId
  );
  const [destinationWallet, setDestinationWallet] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SweepFundsResponse | null>(null);
  const [apiMessage, contextHolder] = message.useMessage();

  // Transaction history state
  const [searchAccountId, setSearchAccountId] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>(
    'all'
  );
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [methodFilter, setMethodFilter] = useState<TransactionMethod | 'all'>(
    'all'
  );
  const [listData, setListData] = useState<TransactionHistoryResponse>({
    data: [],
    total: 0,
  });
  const [transLoading, setTransLoading] = useState(false);
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updatingTransactionId, setUpdatingTransactionId] = useState<
    string | null
  >(null);
  const [reviewingWithdrawTransaction, setReviewingWithdrawTransaction] =
    useState<Transaction | null>(null);
  const [withdrawTransactionHash, setWithdrawTransactionHash] = useState('');
  const [rejectedReason, setRejectedReason] = useState('');
  const [transError, setTransError] = useState<string | null>(null);
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const getTransactionIdentifier = (transaction: Transaction): string =>
    transaction.transactionId || transaction.id;

  const runSweepFunds = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const response = await adminPaymentService.sweepFunds({
        chainId,
        destinationWallet: destinationWallet.trim() || undefined,
        privateKey: privateKey.trim(),
      });

      setResult(response);
      apiMessage.success('Sweep funds executed successfully');
    } catch (requestError) {
      const text =
        requestError instanceof Error
          ? requestError.message
          : 'Failed to execute sweep funds';
      setError(text);
      apiMessage.error(text);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      setListData({ data: [], total: 0 });
      setTransError('Missing access token. Please sign in again.');
      setTransLoading(false);
      return;
    }

    setTransLoading(true);
    setTransError(null);

    try {
      const params: TransactionHistoryParams = {
        take: pageSize,
        skip: (currentPage - 1) * pageSize,
      };

      if (searchAccountId.trim()) {
        params.accountId = searchAccountId.trim();
      }

      if (statusFilter !== 'all') {
        params.status = statusFilter as TransactionStatus;
      }

      if (typeFilter !== 'all') {
        params.type = typeFilter as TransactionType;
      }

      if (methodFilter !== 'all') {
        params.method = methodFilter as TransactionMethod;
      }

      const result = await adminPaymentService.getTransactionHistories(params);
      setListData(result);
      setTotal(result.total ?? 0);
    } catch (fetchError) {
      setListData({ data: [], total: 0 });
      setTransError(
        fetchError instanceof Error
          ? fetchError.message
          : 'Failed to load transactions'
      );
    } finally {
      setTransLoading(false);
    }
  }, [
    authLoading,
    isAuthenticated,
    searchAccountId,
    statusFilter,
    typeFilter,
    methodFilter,
    pageSize,
    currentPage,
  ]);

  useEffect(() => {
    void fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchAccountId, statusFilter, typeFilter, methodFilter]);

  const handlePaginationChange = (page: number, pageSize: number) => {
    setCurrentPage(page);
    setPageSize(pageSize);
  };

  const updateWithdrawTransactionStatus = async (
    transaction: Transaction,
    status: TransactionStatus.COMPLETED | TransactionStatus.REJECTED,
    payload?: {
      transactionHash?: string;
      rejectedReason?: string;
    }
  ) => {
    const transactionId = getTransactionIdentifier(transaction);

    if (!transactionId) {
      apiMessage.error('Missing transactionId');
      return;
    }

    if (status === TransactionStatus.COMPLETED && !payload?.transactionHash) {
      apiMessage.error('Please provide a transaction hash');
      return;
    }

    if (status === TransactionStatus.REJECTED && !payload?.rejectedReason) {
      apiMessage.error('Please provide a rejection reason');
      return;
    }

    try {
      setUpdatingTransactionId(transactionId);

      await adminPaymentService.updateWithdrawTransactionStatus(transactionId, {
        status,
        transactionHash: payload?.transactionHash,
        rejectedReason: payload?.rejectedReason,
        idempotencyKey: createIdempotencyKey(),
      });

      apiMessage.success('Updated withdraw transaction status successfully');
      setReviewingWithdrawTransaction(null);
      setWithdrawTransactionHash('');
      setRejectedReason('');
      await fetchTransactions();
    } catch (requestError) {
      const text =
        requestError instanceof Error
          ? requestError.message
          : 'Failed to update withdraw transaction status';

      apiMessage.error(text);
    } finally {
      setUpdatingTransactionId(null);
    }
  };

  const transactions = useMemo(() => {
    return listData.data ?? [];
  }, [listData.data]);

  const openWithdrawReview = (transaction: Transaction) => {
    setReviewingWithdrawTransaction(transaction);
    setWithdrawTransactionHash(
      transaction.withdrawalMetadata?.transactionHash || transaction.id
    );
    setRejectedReason(transaction.withdrawalMetadata?.rejectedReason || '');
  };

  const closeWithdrawReview = () => {
    setReviewingWithdrawTransaction(null);
    setWithdrawTransactionHash('');
    setRejectedReason('');
  };

  const reviewingWithdrawTransactionId = reviewingWithdrawTransaction
    ? getTransactionIdentifier(reviewingWithdrawTransaction)
    : null;

  const columns: TableColumnsType<Transaction> = [
    {
      title: 'Transaction ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      ellipsis: true,
    },
    {
      title: 'Account ID',
      dataIndex: 'accountId',
      key: 'accountId',
      width: 120,
      ellipsis: true,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (value: number | string) => {
        const type = toNumeric(value) as TransactionType;
        const meta = TRANSACTION_TYPE_META[type] || {
          label: String(value),
          color: 'default',
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (value: number | string) => {
        const status = toNumeric(value) as TransactionStatus;
        const meta = TRANSACTION_STATUS_META[status] || {
          label: String(value),
          color: 'default',
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Method',
      dataIndex: 'method',
      key: 'method',
      width: 80,
      render: (value: number | string) => {
        const method = toNumeric(value) as TransactionMethod;
        const meta = TRANSACTION_METHOD_META[method] || {
          label: String(value),
          color: 'default',
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Net Amount',
      dataIndex: 'netAmount',
      key: 'netAmount',
      width: 110,
      align: 'left',
      render: (value: string) => formatAmount(value),
    },
    {
      title: 'Fee Amount',
      dataIndex: 'feeAmount',
      key: 'feeAmount',
      width: 110,
      align: 'left',
      render: (value: string) => formatAmount(value),
    },
    {
      title: 'Gross Amount',
      dataIndex: 'grossAmount',
      key: 'grossAmount',
      width: 120,
      align: 'left',
      render: (value: string) => formatAmount(value),
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      align: 'left',
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Completed At',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 120,
      align: 'left',
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Action',
      key: 'action',
      width: 180,
      render: (_, record) => {
        const isWithdraw = toNumeric(record.type) === TransactionType.WITHDRAW;
        const isFinalStatus =
          toNumeric(record.status) === TransactionStatus.COMPLETED ||
          toNumeric(record.status) === TransactionStatus.REJECTED;
        const transactionId = getTransactionIdentifier(record);

        return (
          <Button
            icon={<EyeOutlined />}
            type="primary"
            size="small"
            loading={updatingTransactionId === transactionId}
            disabled={
              !isWithdraw ||
              isFinalStatus ||
              updatingTransactionId === transactionId
            }
            onClick={() => openWithdrawReview(record)}
          >
            Review withdraw
          </Button>
        );
      },
    },
  ];

  return (
    <div>
      {contextHolder}
      <Helmet>
        <title>Admin Payment Dashboard</title>
      </Helmet>

      <Modal
        title={
          <Space size={8}>
            <Typography.Text strong>
              Review Withdraw Transaction
            </Typography.Text>
            {reviewingWithdrawTransaction ? (
              <Tag color="red">WITHDRAW</Tag>
            ) : null}
          </Space>
        }
        open={!!reviewingWithdrawTransaction}
        onCancel={closeWithdrawReview}
        destroyOnClose
        width={760}
        footer={[
          <Button key="cancel" onClick={closeWithdrawReview}>
            Cancel
          </Button>,
          <Button
            key="reject"
            danger
            icon={<CloseCircleOutlined />}
            loading={updatingTransactionId === reviewingWithdrawTransactionId}
            disabled={!reviewingWithdrawTransaction}
            onClick={() => {
              if (!reviewingWithdrawTransaction) {
                return;
              }

              void updateWithdrawTransactionStatus(
                reviewingWithdrawTransaction,
                TransactionStatus.REJECTED,
                {
                  rejectedReason: rejectedReason.trim(),
                }
              );
            }}
          >
            Reject withdraw
          </Button>,
          <Button
            key="complete"
            type="primary"
            icon={<CheckCircleOutlined />}
            loading={updatingTransactionId === reviewingWithdrawTransactionId}
            disabled={!reviewingWithdrawTransaction}
            onClick={() => {
              if (!reviewingWithdrawTransaction) {
                return;
              }

              void updateWithdrawTransactionStatus(
                reviewingWithdrawTransaction,
                TransactionStatus.COMPLETED,
                {
                  transactionHash: withdrawTransactionHash.trim(),
                }
              );
            }}
          >
            Mark completed
          </Button>,
        ]}
      >
        {reviewingWithdrawTransaction ? (
          <Flex vertical gap="middle">
            <Alert
              type="info"
              showIcon
              message="This form calls the withdraw status API directly"
              description="Use Mark completed when the blockchain transfer has a valid hash. Use Reject withdraw when the request must be declined with a reason. The idempotency key is generated automatically."
            />

            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="Transaction ID">
                {reviewingWithdrawTransaction.id}
              </Descriptions.Item>
              <Descriptions.Item label="Admin Transaction ID">
                {reviewingWithdrawTransactionId}
              </Descriptions.Item>
              <Descriptions.Item label="Account ID">
                {reviewingWithdrawTransaction.accountId}
              </Descriptions.Item>
              <Descriptions.Item label="Current Status">
                <Tag
                  color={
                    TRANSACTION_STATUS_META[
                      toNumeric(reviewingWithdrawTransaction.status)
                    ]?.color || 'default'
                  }
                >
                  {TRANSACTION_STATUS_META[
                    toNumeric(reviewingWithdrawTransaction.status)
                  ]?.label || reviewingWithdrawTransaction.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Amount">
                {formatAmount(reviewingWithdrawTransaction.netAmount)}
              </Descriptions.Item>
              <Descriptions.Item label="Chain / Address">
                {reviewingWithdrawTransaction.withdrawalMetadata?.chainId ||
                  '-'}
                {' / '}
                {reviewingWithdrawTransaction.withdrawalMetadata?.address ||
                  '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Existing Blockchain Hash">
                {reviewingWithdrawTransaction.withdrawalMetadata
                  ?.transactionHash || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Existing Rejection Reason">
                {reviewingWithdrawTransaction.withdrawalMetadata
                  ?.rejectedReason || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Flex vertical gap="small">
              <Typography.Text strong>
                Blockchain transaction hash for completion
              </Typography.Text>
              <Input
                value={withdrawTransactionHash}
                onChange={(e) => setWithdrawTransactionHash(e.target.value)}
                placeholder="Enter the on-chain transaction hash"
              />
            </Flex>

            <Flex vertical gap="small">
              <Typography.Text strong>
                Rejection reason for declined withdrawals
              </Typography.Text>
              <Input.TextArea
                value={rejectedReason}
                onChange={(e) => setRejectedReason(e.target.value)}
                placeholder="Explain why this withdrawal is being rejected"
                rows={4}
              />
            </Flex>
          </Flex>
        ) : null}
      </Modal>

      <Row gutter={[8, 8]}>
        {/* Sweep Funds Section */}
        <Col span={24}>
          <Card>
            <Flex vertical gap="small">
              {error ? (
                <Alert
                  type="error"
                  showIcon
                  message="Admin payment request failed"
                  description={error}
                />
              ) : null}

              <Typography.Title level={5}>Sweep Funds</Typography.Title>

              <Space wrap size="small">
                <Select<SupportedPaymentChainId>
                  value={chainId}
                  onChange={setChainId}
                  style={{ width: 180 }}
                  options={SUPPORTED_CHAINS}
                />
                <Input
                  prefix={<WalletOutlined />}
                  value={destinationWallet}
                  onChange={(e) => setDestinationWallet(e.target.value)}
                  placeholder="Destination wallet (optional)"
                  style={{ width: 420 }}
                />
                <Input
                  prefix={<WalletOutlined />}
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  placeholder="Private Key"
                  style={{ width: 420 }}
                />
                <Button
                  type="primary"
                  loading={loading}
                  onClick={() => void runSweepFunds()}
                >
                  Sweep Funds
                </Button>
              </Space>

              {result ? (
                <Descriptions
                  bordered
                  size="small"
                  column={1}
                  title="Sweep Result"
                >
                  <Descriptions.Item label="Chain ID">
                    {result.chainId}
                  </Descriptions.Item>
                  <Descriptions.Item label="Destination Wallet">
                    {result.destinationWallet}
                  </Descriptions.Item>
                  <Descriptions.Item label="Total Swept">
                    {result.totalSwept}
                  </Descriptions.Item>
                  <Descriptions.Item label="Last Swept Transaction ID">
                    {result.lastSweptTransactionId}
                  </Descriptions.Item>
                </Descriptions>
              ) : null}
            </Flex>
          </Card>
        </Col>

        {/* Transaction History Section */}
        <Col span={24}>
          <Card>
            <Flex vertical gap="small">
              <Typography.Title level={5}>Transaction History</Typography.Title>

              <Space wrap size="small">
                <Input
                  value={searchAccountId}
                  placeholder="Search by account ID"
                  prefix={<SearchOutlined />}
                  onChange={(e) => setSearchAccountId(e.target.value)}
                  style={{ width: 250 }}
                  allowClear
                />
                <Select<TransactionType | 'all'>
                  value={typeFilter}
                  onChange={(value) => setTypeFilter(value)}
                  style={{ width: 140 }}
                  options={[
                    { label: 'All types', value: 'all' },
                    { label: 'Deposit', value: 0 },
                    { label: 'Withdraw', value: 1 },
                  ]}
                />
                <Select<TransactionStatus | 'all'>
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value)}
                  style={{ width: 160 }}
                  options={[
                    { label: 'All status', value: 'all' },
                    { label: 'Pending', value: 0 },
                    { label: 'Approved', value: 1 },
                    { label: 'Processing', value: 2 },
                    { label: 'Completed', value: 3 },
                    { label: 'Failed', value: 4 },
                    { label: 'Rejected', value: 5 },
                    { label: 'Cancelled', value: 6 },
                  ]}
                />
                <Select<TransactionMethod | 'all'>
                  value={methodFilter}
                  onChange={(value) => setMethodFilter(value)}
                  style={{ width: 140 }}
                  options={[
                    { label: 'All methods', value: 'all' },
                    { label: 'Fiat', value: 0 },
                    { label: 'Crypto', value: 1 },
                  ]}
                />
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    setSearchAccountId('');
                    setStatusFilter('all');
                    setTypeFilter('all');
                    setMethodFilter('all');
                    setCurrentPage(1);
                    void fetchTransactions();
                  }}
                >
                  Refresh
                </Button>
              </Space>

              {transError ? (
                <Alert
                  type="error"
                  showIcon
                  message="Cannot load transactions"
                  description={transError}
                />
              ) : transLoading ? (
                <Loader />
              ) : (
                <>
                  <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={transactions}
                    pagination={{
                      pageSize,
                      current: currentPage,
                      total,
                      showSizeChanger: true,
                      pageSizeOptions: ['5', '10', '20', '30'],
                      onChange: handlePaginationChange,
                    }}
                    scroll={{ x: 2000 }}
                    sticky
                    size="small"
                  />
                </>
              )}
            </Flex>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
