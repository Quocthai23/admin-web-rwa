import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Col,
  Divider,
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
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import {
  AdminUser,
  AdminUsersListResponse,
  AdminUserStatus,
} from '../../types/api/adminUser.types';
import { adminUserService } from '../../services/admin-user/adminUserService';

interface UserAccount {
  id: string;
  name: string;
  accountTypeId: string;
  availableBalance: string;
  equity: string;
  lockedBalance: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_META: Record<AdminUserStatus, { label: string; color: string }> = {
  0: { label: 'PENDING', color: 'gold' },
  1: { label: 'ACTIVE', color: 'green' },
  2: { label: 'LOCKED', color: 'orange' },
  3: { label: 'DELETED', color: 'red' },
};

const toNumeric = (value: number | string): number =>
  typeof value === 'string' ? Number(value) : value;

const formatDate = (value: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

export const AdminUsersDashboardPage = () => {
  const [searchEmail, setSearchEmail] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatus | 'all'>(
    'all'
  );
  const [listData, setListData] = useState<AdminUsersListResponse>({
    data: [],
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [apiMessage, contextHolder] = message.useMessage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [selectedUser, setSelectedUser] = useState<
    (AdminUser & { userAccount?: UserAccount[] }) | null
  >(null);
  const [accountsModalVisible, setAccountsModalVisible] = useState(false);

  const extractErrorCode = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') {
      return undefined;
    }

    const response = (value as { response?: unknown }).response;
    if (!response || typeof response !== 'object') {
      return undefined;
    }

    const data = (response as { data?: unknown }).data;
    if (!data || typeof data !== 'object') {
      return undefined;
    }

    const code = (data as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  };

  const fetchUsers = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      setListData({ data: [], total: 0 });
      setError('Missing access token. Please sign in again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await adminUserService.list({
        take: pageSize,
        skip: (currentPage - 1) * pageSize,
        ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        ...(searchEmail.trim() ? { email: searchEmail.trim() } : {}),
      });

      setListData(result);
      setTotal(result.total ?? 0);
    } catch (fetchError) {
      const errorCode = extractErrorCode(fetchError);

      // Backend currently has malformed emails on some deleted users.
      // Retry with ACTIVE users to keep admin page usable.
      if (statusFilter === 'all' && errorCode === 'validation-error') {
        try {
          const fallback = await adminUserService.list({
            take: pageSize,
            skip: (currentPage - 1) * pageSize,
            status: 1,
            ...(searchEmail.trim() ? { email: searchEmail.trim() } : {}),
          });
          setListData(fallback);
          setTotal(fallback.total ?? 0);
          setError(null);
          apiMessage.warning(
            'Backend data has invalid email format on some users. Showing Active users only.'
          );
          return;
        } catch {
          // Fallback failed, continue with default error handling below.
        }
      }

      setListData({ data: [], total: 0 });
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : 'Failed to load users'
      );
    } finally {
      setLoading(false);
    }
  }, [
    apiMessage,
    authLoading,
    isAuthenticated,
    statusFilter,
    pageSize,
    currentPage,
    searchEmail,
  ]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchEmail, statusFilter]);

  const handlePaginationChange = (page: number, pageSize: number) => {
    setCurrentPage(page);
    setPageSize(pageSize);
  };

  const users = useMemo(() => {
    return listData.data ?? [];
  }, [listData.data]);

  const columns: TableColumnsType<AdminUser> = [
    {
      title: 'User ID',
      dataIndex: 'id',
      key: 'id',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 230,
      ellipsis: true,
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      width: 180,
      ellipsis: true,
      render: (value: string) => value || '-',
    },
    {
      title: 'Reference Code',
      dataIndex: 'referenceCode',
      key: 'referenceCode',
      width: 170,
      ellipsis: true,
      render: (value: string) => value || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (value: number | string) => {
        const status = toNumeric(value) as AdminUserStatus;
        const meta = STATUS_META[status] || {
          label: String(value),
          color: 'default',
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 190,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => {
        return (
          <Button
            type="primary"
            size="small"
            onClick={() => {
              const userWithAccount = record as AdminUser & {
                userAccount?: UserAccount[];
              };
              setSelectedUser(userWithAccount);
              setAccountsModalVisible(true);
            }}
          >
            View Accounts
          </Button>
        );
      },
    },
  ];

  return (
    <div>
      {contextHolder}
      <Helmet>
        <title>Admin Users Dashboard</title>
      </Helmet>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Flex vertical gap="middle">
              <Space wrap>
                <Input
                  value={searchEmail}
                  placeholder="Search by email"
                  prefix={<SearchOutlined />}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  style={{ width: 300 }}
                  allowClear
                />
                <Select<AdminUserStatus | 'all'>
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value)}
                  style={{ width: 180 }}
                  options={[
                    { label: 'All status', value: 'all' },
                    { label: 'Pending', value: 0 },
                    { label: 'Active', value: 1 },
                    { label: 'Locked', value: 2 },
                    { label: 'Deleted', value: 3 },
                  ]}
                />
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    setSearchEmail('');
                    setStatusFilter('all');
                    setCurrentPage(1);
                    void fetchUsers();
                  }}
                >
                  Refresh
                </Button>
              </Space>

              {error ? (
                <Alert
                  type="error"
                  showIcon
                  message="Cannot load users"
                  description={error}
                />
              ) : loading ? (
                <Loader />
              ) : (
                <>
                  <Typography.Text type="secondary">
                    Total users: {total} | Displaying: {users.length}
                  </Typography.Text>
                  <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={users}
                    pagination={{
                      pageSize,
                      current: currentPage,
                      total,
                      showSizeChanger: true,
                      pageSizeOptions: ['5', '10', '20', '30'],
                      onChange: handlePaginationChange,
                    }}
                    scroll={{ x: 1400 }}
                    sticky
                  />
                </>
              )}
            </Flex>
          </Card>
        </Col>
      </Row>

      <Modal
        title={`User Accounts - ${selectedUser?.email || ''}`}
        open={accountsModalVisible}
        onCancel={() => {
          setAccountsModalVisible(false);
          setSelectedUser(null);
        }}
        footer={null}
        width={700}
      >
        {selectedUser?.userAccount && selectedUser.userAccount.length > 0 ? (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {selectedUser.userAccount.map((account) => (
              <div
                key={account.id}
                style={{
                  padding: '16px',
                  border: '1px solid #e8e8e8',
                  borderRadius: '6px',
                  backgroundColor: '#fafafa',
                }}
              >
                <Flex vertical gap="small">
                  <Flex justify="space-between" align="center">
                    <Typography.Title level={5} style={{ margin: 0 }}>
                      {account.name}
                    </Typography.Title>
                    <Tag color="blue">{account.accountTypeId}</Tag>
                  </Flex>

                  <Divider style={{ margin: '8px 0' }} />

                  <Row gutter={[16, 8]}>
                    <Col span={12}>
                      <Flex vertical gap="2">
                        <Typography.Text
                          type="secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Account ID
                        </Typography.Text>
                        <Typography.Text strong>{account.id}</Typography.Text>
                      </Flex>
                    </Col>
                    <Col span={12}>
                      <Flex vertical gap="2">
                        <Typography.Text
                          type="secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Created At
                        </Typography.Text>
                        <Typography.Text strong>
                          {formatDate(account.createdAt)}
                        </Typography.Text>
                      </Flex>
                    </Col>
                  </Row>

                  <Divider style={{ margin: '8px 0' }} />

                  <Flex vertical gap="8">
                    <Flex justify="space-between">
                      <Flex vertical gap="2">
                        <Typography.Text
                          type="secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Available Balance
                        </Typography.Text>
                        <Typography.Text strong style={{ fontSize: '14px' }}>
                          {account.availableBalance}
                        </Typography.Text>
                      </Flex>
                      <Flex vertical gap="2" align="flex-end">
                        <Typography.Text
                          type="secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Locked Balance
                        </Typography.Text>
                        <Typography.Text strong style={{ fontSize: '14px' }}>
                          {account.lockedBalance}
                        </Typography.Text>
                      </Flex>
                    </Flex>

                    <Flex vertical gap="2">
                      <Typography.Text
                        type="secondary"
                        style={{ fontSize: '12px' }}
                      >
                        Equity
                      </Typography.Text>
                      <Typography.Text strong style={{ fontSize: '14px' }}>
                        {account.equity}
                      </Typography.Text>
                    </Flex>
                  </Flex>
                </Flex>
              </div>
            ))}
          </Space>
        ) : (
          <Typography.Text type="secondary">No accounts found</Typography.Text>
        )}
      </Modal>
    </div>
  );
};
