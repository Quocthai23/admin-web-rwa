import { useEffect, useMemo, useState } from 'react';
import { Card, Loader, PageHeader } from '../../components';
import {
  Alert,
  Button,
  Col,
  Flex,
  Input,
  Row,
  Select,
  Space,
  Tag,
  Table,
  Typography,
} from 'antd';
import {
  HomeOutlined,
  PieChartOutlined,
  FilterOutlined,
  TeamOutlined,
  UserOutlined,
  DollarOutlined,
  LineChartOutlined,
} from '@ant-design/icons';
import { DASHBOARD_ITEMS, PATH_DASHBOARD } from '../../constants';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useStylesContext } from '../../context';

import type { TableColumnsType } from 'antd';
import type { AdminUser } from '../../types/api/adminUser.types';
import type {
  AdminMetricPoint,
  MetricsTimeframe,
} from '../../types/api/adminMetrics.types';
import type { UserProfileDto } from '../../types/api/auth.types';
import type {
  AccountInfoResponse,
  UserListItem,
} from '../../types/api/user.types';
import CountUp from 'react-countup';
import { adminUserService } from '../../services/admin-user/adminUserService';
import { adminMetricsService } from '../../services/admin-metrics/adminMetricsService';
import { userService } from '../../services/user/userService';

const formatDateTime = (value?: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const formatNumber = (value: string | number | null | undefined): string => {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return '-';
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const parseOptionalNumber = (
  value: string | number | null | undefined
): number | null => {
  if (value === null || value === undefined) return null;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

const LIQUIDATION_MARGIN_RATIO = 100;
const DANGER_MARGIN_RATIO = 120;
const WARNING_MARGIN_RATIO = 150;

type RiskLevel = 'safe' | 'warning' | 'danger';

const getRiskLevelFromMarginRatio = (ratio: number | null): RiskLevel => {
  if (ratio === null) return 'safe';
  if (ratio <= DANGER_MARGIN_RATIO) return 'danger';
  if (ratio <= WARNING_MARGIN_RATIO) return 'warning';
  return 'safe';
};

const getRiskTagColor = (level: RiskLevel): 'green' | 'orange' | 'red' => {
  if (level === 'danger') return 'red';
  if (level === 'warning') return 'orange';
  return 'green';
};

const formatMarginRatio = (ratio: number | null): string => {
  if (ratio === null) return '-';
  return `${ratio.toFixed(2)}%`;
};

const calculateRiskScore = (marginRatio: number | null): number | null => {
  if (marginRatio === null) return null;

  if (marginRatio <= LIQUIDATION_MARGIN_RATIO) {
    return 100;
  }

  if (marginRatio >= 300) {
    return 0;
  }

  const score = ((300 - marginRatio) / (300 - LIQUIDATION_MARGIN_RATIO)) * 100;
  return Math.max(0, Math.min(100, score));
};

const formatRiskScore = (score: number | null): string => {
  if (score === null) return '-';
  return score.toFixed(0);
};

const getStatusTag = (status: number | string | undefined) => {
  if (status === 1 || status === '1' || status === 'active') {
    return <Tag color="green">Active</Tag>;
  }
  if (status === 0 || status === '0' || status === 'inactive') {
    return <Tag color="default">Inactive</Tag>;
  }
  if (status === 2 || status === '2' || status === 'locked') {
    return <Tag color="orange">Locked</Tag>;
  }
  if (status === 3 || status === '3' || status === 'deleted') {
    return <Tag color="red">Deleted</Tag>;
  }
  return <Tag>{String(status ?? 'Unknown')}</Tag>;
};

const parseMetricValue = (value: string): number => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const getKpiLookbackMs = (timeframe: MetricsTimeframe): number => {
  switch (timeframe) {
    case '5m':
      return 4 * 60 * 60 * 1000;
    case '15m':
      return 12 * 60 * 60 * 1000;
    case '1h':
      return 24 * 60 * 60 * 1000;
    case '4h':
      return 7 * 24 * 60 * 60 * 1000;
    case '1d':
      return 30 * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
};

const getKpiWindowLabel = (timeframe: MetricsTimeframe): string => {
  switch (timeframe) {
    case '5m':
      return '4h';
    case '15m':
      return '12h';
    case '1h':
      return '24h';
    case '4h':
      return '7d';
    case '1d':
      return '30d';
    default:
      return '24h';
  }
};

export const DefaultDashboardPage = () => {
  const stylesContext = useStylesContext();
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [adminMetrics, setAdminMetrics] = useState<AdminMetricPoint[]>([]);
  const [platformUsers, setPlatformUsers] = useState<UserListItem[]>([]);
  const [myProfile, setMyProfile] = useState<UserProfileDto | null>(null);
  const [kpiTimeframe, setKpiTimeframe] = useState<MetricsTimeframe>('1d');
  const [kpiSymbolInput, setKpiSymbolInput] = useState('');
  const [kpiSymbol, setKpiSymbol] = useState('');
  const [accountInfoById, setAccountInfoById] = useState<
    Record<string, AccountInfoResponse>
  >({});
  const [loading, setLoading] = useState(true);
  const [kpiLoading, setKpiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kpiError, setKpiError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchDashboardData = async () => {
      try {
        if (mounted) {
          setLoading(true);
          setError(null);
        }

        const [adminUsersRes, usersRes, profileRes] = await Promise.allSettled([
          adminUserService.list({ take: 8, skip: 0 }),
          userService.listUsers({ take: 12, skip: 0 }),
          userService.getMyProfile(),
        ]);

        const adminList =
          adminUsersRes.status === 'fulfilled' ? adminUsersRes.value.data : [];
        const userList =
          usersRes.status === 'fulfilled' ? usersRes.value.data : [];
        const profile =
          profileRes.status === 'fulfilled' ? profileRes.value : null;

        const accountIds = adminList
          .map((user) => user.id)
          .filter((id): id is string => typeof id === 'string' && id.length > 0)
          .slice(0, 4);

        const accountPairs = await Promise.all(
          accountIds.map(async (id) => {
            try {
              const info = await userService.getAccountInfo(id);
              return [id, info] as const;
            } catch {
              return null;
            }
          })
        );

        const accountMap = accountPairs.reduce<
          Record<string, AccountInfoResponse>
        >((acc, item) => {
          if (item) {
            acc[item[0]] = item[1];
          }
          return acc;
        }, {});

        if (!mounted) {
          return;
        }

        setAdminUsers(adminList);
        setPlatformUsers(userList);
        setMyProfile(profile);
        setAccountInfoById(accountMap);

        if (
          adminUsersRes.status === 'rejected' &&
          usersRes.status === 'rejected' &&
          profileRes.status === 'rejected'
        ) {
          setError('Khong the tai du lieu dashboard tu API.');
        }
      } catch (error) {
        if (mounted) {
          setError(
            error instanceof Error ? error.message : 'Failed to load data'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void fetchDashboardData();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchKpiMetrics = async () => {
      const endDate = new Date();
      const startDate = new Date(
        endDate.getTime() - getKpiLookbackMs(kpiTimeframe)
      );

      try {
        if (active) {
          setKpiLoading(true);
          setKpiError(null);
        }

        const metricsRes = await adminMetricsService.list({
          metric: 'order_count',
          timeframe: kpiTimeframe,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          accountType: 'real',
          symbol: kpiSymbol.trim() || undefined,
        });

        if (!active) {
          return;
        }

        setAdminMetrics(metricsRes.data);
      } catch (kpiFetchError) {
        if (active) {
          setAdminMetrics([]);
          setKpiError(
            kpiFetchError instanceof Error
              ? kpiFetchError.message
              : 'Khong the tai KPI metrics.'
          );
        }
      } finally {
        if (active) {
          setKpiLoading(false);
        }
      }
    };

    void fetchKpiMetrics();

    return () => {
      active = false;
    };
  }, [kpiSymbol, kpiTimeframe]);

  const activeAdminCount = useMemo(
    () =>
      adminUsers.filter((user) => user.status === 1 || user.status === '1')
        .length,
    [adminUsers]
  );

  const totalOrderCount = useMemo(
    () =>
      adminMetrics.reduce(
        (sum, point) => sum + parseMetricValue(point.value),
        0
      ),
    [adminMetrics]
  );

  const applyKpiFilters = () => {
    setKpiSymbol(kpiSymbolInput.trim().toUpperCase());
  };

  const freshUsers7d = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return platformUsers.filter((user) => {
      if (!user.createdAt) {
        return false;
      }
      const timestamp = new Date(user.createdAt).getTime();
      return !Number.isNaN(timestamp) && timestamp >= sevenDaysAgo;
    }).length;
  }, [platformUsers]);

  const exposureRows = useMemo(
    () =>
      adminUsers.slice(0, 4).map((user) => {
        const info = accountInfoById[user.id];
        const marginRaw = parseOptionalNumber(info?.redis.margin);
        const equityRaw = parseOptionalNumber(info?.redis.equity);
        const ratioFromApi = parseOptionalNumber(info?.redis.marginRatio);
        const ratioComputed =
          marginRaw && marginRaw > 0 && equityRaw !== null
            ? (equityRaw / marginRaw) * 100
            : null;
        const marginRatio = ratioFromApi ?? ratioComputed;
        const riskScore = calculateRiskScore(marginRatio);
        return {
          key: user.id,
          accountId: user.id,
          email: user.email,
          balance: info ? formatNumber(info.redis.balance) : '-',
          equity: info ? formatNumber(info.redis.equity) : '-',
          margin: info ? formatNumber(info.redis.margin) : '-',
          marginRatio,
          riskScore,
          positionsCount: info ? info.db.positionsCount : '-',
          symbols: info ? info.symbolStats.length : '-',
          updatedAt: info ? formatDateTime(info.redis.updatedAt) : '-',
        };
      }),
    [accountInfoById, adminUsers]
  );

  const platformUserColumns: TableColumnsType<UserListItem> = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
    },
    {
      title: 'Name',
      key: 'name',
      render: (_value: unknown, record) => {
        const fullName = `${record.firstName || ''} ${
          record.lastName || ''
        }`.trim();
        return fullName || record.username || '-';
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (value: number | string | undefined) => getStatusTag(value),
    },
    {
      title: 'Roles',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[] | undefined) =>
        roles && roles.length ? roles.slice(0, 2).join(', ') : '-',
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value: string | undefined) => formatDateTime(value),
    },
  ];

  const exposureColumns: TableColumnsType<(typeof exposureRows)[number]> = [
    {
      title: 'Account',
      dataIndex: 'accountId',
      key: 'accountId',
      ellipsis: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
    },
    {
      title: 'Equity',
      dataIndex: 'equity',
      key: 'equity',
    },
    {
      title: 'Margin',
      dataIndex: 'margin',
      key: 'margin',
    },
    {
      title: 'Margin Ratio',
      dataIndex: 'marginRatio',
      key: 'marginRatio',
      render: (value: number | null) => {
        if (value === null) {
          return '-';
        }

        const level = getRiskLevelFromMarginRatio(value);
        const color = getRiskTagColor(level);
        const isLiquidationZone = value <= LIQUIDATION_MARGIN_RATIO;

        return (
          <Tag color={color}>
            {formatMarginRatio(value)}
            {isLiquidationZone ? ' (Liquidation)' : ''}
          </Tag>
        );
      },
    },
    {
      title: 'Risk Score',
      dataIndex: 'riskScore',
      key: 'riskScore',
      render: (value: number | null, record) => {
        if (value === null) {
          return '-';
        }

        const level = getRiskLevelFromMarginRatio(record.marginRatio);
        const color = getRiskTagColor(level);
        return <Tag color={color}>{formatRiskScore(value)}</Tag>;
      },
    },
    {
      title: 'Open Positions',
      dataIndex: 'positionsCount',
      key: 'positionsCount',
    },
    {
      title: 'Symbols',
      dataIndex: 'symbols',
      key: 'symbols',
    },
    {
      title: 'Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
    },
  ];

  return (
    <div>
      <Helmet>
        <title>Default | Antd Dashboard</title>
      </Helmet>
      <PageHeader
        title="default dashboard"
        extra={[
          <Link key="support" to={PATH_DASHBOARD.support}>
            <Button>Support</Button>
          </Link>,
          <Link key="feedback" to={PATH_DASHBOARD.feedback}>
            <Button>Feedback</Button>
          </Link>,
          <Link key="admin-users" to={PATH_DASHBOARD.adminUsers}>
            <Button icon={<TeamOutlined />}>Admin Users</Button>
          </Link>,

          <Link key="admin-payment" to={PATH_DASHBOARD.adminPayment}>
            <Button>Admin Payment</Button>
          </Link>,
          <Button
            key="filter"
            icon={<FilterOutlined />}
            disabled
            title="Filters (currently not available)"
          >
            Filters
          </Button>,
        ]}
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined />
                <span>home</span>
              </>
            ),
            path: '/',
          },
          {
            title: (
              <>
                <PieChartOutlined />
                <span>dashboards</span>
              </>
            ),
            menu: {
              items: DASHBOARD_ITEMS.map((d) => ({
                key: d.title,
                title: <Link to={d.path}>{d.title}</Link>,
              })),
            },
          },
          {
            title: 'default',
          },
        ]}
      />
      <Row {...stylesContext?.rowProps}>
        <Col span={24}>
          <Card variant="borderless" title="Trading Desk KPI Filters">
            <Space wrap>
              <Select<MetricsTimeframe>
                value={kpiTimeframe}
                onChange={setKpiTimeframe}
                style={{ width: 140 }}
                options={[
                  { label: '5m', value: '5m' },
                  { label: '15m', value: '15m' },
                  { label: '1h', value: '1h' },
                  { label: '4h', value: '4h' },
                  { label: '1d', value: '1d' },
                ]}
              />
              <Input
                value={kpiSymbolInput}
                onChange={(e) => setKpiSymbolInput(e.target.value)}
                placeholder="Symbol (e.g. BTCUSDT)"
                style={{ width: 200 }}
                allowClear
                onPressEnter={applyKpiFilters}
              />
              <Button onClick={applyKpiFilters} type="primary">
                Apply KPI Filters
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card style={{ height: '100%' }}>
            <Flex vertical gap="small">
              <Typography.Text type="secondary">
                Current Session (User API)
              </Typography.Text>
              <Space align="center" size="middle">
                <UserOutlined />
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {myProfile?.email || 'No profile'}
                </Typography.Title>
              </Space>
              <Typography.Text>
                Roles:{' '}
                {myProfile?.roles && myProfile.roles.length
                  ? myProfile.roles.join(', ')
                  : '-'}
              </Typography.Text>
              <Typography.Text type="secondary">
                Updated:{' '}
                {formatDateTime(myProfile?.updatedAt || myProfile?.createdAt)}
              </Typography.Text>
            </Flex>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card style={{ height: '100%' }}>
            <Flex vertical align="center" gap="middle">
              <Typography.Title style={{ margin: 0 }}>
                <CountUp end={activeAdminCount} />
              </Typography.Title>
              <Typography.Text>Active Admins</Typography.Text>
            </Flex>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card style={{ height: '100%' }}>
            <Flex vertical align="center" gap="middle">
              <UserOutlined style={{ fontSize: 18 }} />
              <Typography.Title style={{ margin: 0 }}>
                <CountUp end={platformUsers.length} />
              </Typography.Title>
              <Typography.Text>Total Platform Users</Typography.Text>
            </Flex>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card style={{ height: '100%' }}>
            <Flex vertical align="center" gap="middle">
              <LineChartOutlined style={{ fontSize: 18 }} />
              <Typography.Title style={{ margin: 0 }}>
                <CountUp end={Math.round(totalOrderCount)} />
              </Typography.Title>
              <Typography.Text>
                Orders ({getKpiWindowLabel(kpiTimeframe)})
              </Typography.Text>
              <Typography.Text type="secondary">
                {kpiSymbol ? `Symbol: ${kpiSymbol}` : 'All symbols'}
              </Typography.Text>
              {kpiError ? (
                <Typography.Text type="danger">KPI load failed</Typography.Text>
              ) : null}
              {kpiLoading ? (
                <Typography.Text type="secondary">Updating...</Typography.Text>
              ) : null}
            </Flex>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card style={{ height: '100%' }}>
            <Flex vertical align="center" gap="middle">
              <DollarOutlined style={{ fontSize: 18 }} />
              <Typography.Title style={{ margin: 0 }}>
                <CountUp end={freshUsers7d} />
              </Typography.Title>
              <Typography.Text>New Users (7d)</Typography.Text>
            </Flex>
          </Card>
        </Col>

        {error ? (
          <Col span={24}>
            <Alert type="warning" showIcon message={error} />
          </Col>
        ) : null}

        <Col span={24}>
          <Card
            title="Recent Platform Users (User API)"
            extra={
              <Link to={PATH_DASHBOARD.adminUsers}>
                <Button>View all</Button>
              </Link>
            }
            variant="borderless"
          >
            {loading ? (
              <Loader />
            ) : platformUsers.length === 0 ? (
              <Alert message="No users found" type="info" showIcon />
            ) : (
              <Table
                columns={platformUserColumns}
                dataSource={platformUsers.map((user, index) => ({
                  ...user,
                  key: user.id || index,
                }))}
                pagination={false}
                size="small"
              />
            )}
          </Card>
        </Col>

        <Col span={24}>
          <Card
            title="Account Exposure Snapshot (Admin User API)"
            variant="borderless"
          >
            {loading ? (
              <Loader />
            ) : exposureRows.length === 0 ? (
              <Alert
                message="No account snapshots available"
                type="info"
                showIcon
              />
            ) : (
              <Table
                columns={exposureColumns}
                dataSource={exposureRows}
                pagination={false}
                size="small"
                scroll={{ x: 1200 }}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};
