import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Col,
  ConfigProvider,
  Flex,
  Form,
  Input,
  Modal,
  Pagination,
  Row,
  Space,
  Table,
  message,
  theme,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  EditOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import {
  AdminAsset,
  AdminAssetsListResponse,
  UpsertAdminAssetPayload,
} from '../../types/api/adminAsset.types';
import { adminAssetsService } from '../../services/admin-assets/adminAssetsService';

const formatDate = (value: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

type AssetFormValue = {
  symbol: string;
  priceSourceSymbol?: string;
  name: string;
  categoryId: string;
  logo: string;
  digit: number;
  spread: string;
  marginCurrency: string;
  profitCurrency: string;
  chartMode: number;
  trade: number;
  minTradeSize: string;
  maxTradeSize: string;
  volumeStep: string;
  pipSize: string;
  slippage: string;
  swapType?: string;
  swapLong: string;
  swapShort: string;
  swapRates: string;
  maxLeverage: number;
  marginMultiplier: string;
  contractSize: string;
  tradingCommissionPerLot: string;
  ibCommissionPerLot: string;
  rebatePerLot: string;
  isActive: boolean;
  minSpread: string;
  spreadMultiplier: string;
  tpslSpreadMultiplier: string;
};

const toAssetFormValue = (asset: AdminAsset): AssetFormValue => ({
  symbol: asset.symbol,
  priceSourceSymbol: asset.priceSourceSymbol || '',
  name: asset.name,
  categoryId: asset.categoryId,
  logo: asset.logo,
  digit: asset.digit,
  spread: asset.spread,
  marginCurrency: asset.marginCurrency,
  profitCurrency: asset.profitCurrency,
  chartMode: asset.chartMode,
  trade: asset.trade,
  minTradeSize: asset.minTradeSize,
  maxTradeSize: asset.maxTradeSize,
  volumeStep: asset.volumeStep,
  pipSize: asset.pipSize,
  slippage: asset.slippage,
  swapType: asset.swapType || '',
  swapLong: asset.swapLong,
  swapShort: asset.swapShort,
  swapRates: asset.swapRates,
  maxLeverage: asset.maxLeverage,
  marginMultiplier: asset.marginMultiplier,
  contractSize: asset.contractSize,
  tradingCommissionPerLot: asset.tradingCommissionPerLot,
  ibCommissionPerLot: asset.ibCommissionPerLot,
  rebatePerLot: asset.rebatePerLot,
  isActive: asset.isActive,
  minSpread: asset.minSpread,
  spreadMultiplier: asset.spreadMultiplier,
  tpslSpreadMultiplier: asset.tpslSpreadMultiplier,
});

const toUpsertPayload = (value: AssetFormValue): UpsertAdminAssetPayload => ({
  ...value,
  priceSourceSymbol: value.priceSourceSymbol?.trim() || undefined,
  swapType: value.swapType?.trim() || undefined,
});

export const AdminAssetsDashboardPage = () => {
  const [listData, setListData] = useState<AdminAssetsListResponse>({
    data: [],
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiMessage, contextHolder] = message.useMessage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<AdminAsset | null>(null);
  const [form] = Form.useForm<AssetFormValue>();
  const { token } = theme.useToken();

  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchAssets = useCallback(async () => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setListData({ data: [], total: 0 });
      setError('Missing access token. Please sign in again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await adminAssetsService.list();
      setListData(result);
    } catch (err) {
      setListData({ data: [], total: 0 });
      setError(err instanceof Error ? err.message : 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    void fetchAssets();
  }, [fetchAssets]);

  const handleReloadConfig = async () => {
    try {
      setLoading(true);
      await adminAssetsService.reloadConfig();
      apiMessage.success('Assets config reloaded successfully');
      await fetchAssets();
    } catch (err) {
      apiMessage.error(err instanceof Error ? err.message : 'Reload failed');
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (asset: AdminAsset) => {
    setSelectedAsset(asset);
    form.setFieldsValue(toAssetFormValue(asset));
    setEditModalOpen(true);
  };

  const handleSave = async () => {
    if (!selectedAsset) return;

    try {
      const values = await form.validateFields();
      setSaving(true);
      await adminAssetsService.upsert(
        selectedAsset.id,
        toUpsertPayload(values)
      );
      apiMessage.success('Asset updated successfully');
      setEditModalOpen(false);
      setSelectedAsset(null);
      form.resetFields();
      await fetchAssets();
    } catch (err) {
      if (err instanceof Error) apiMessage.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredAssets = useMemo(() => {
    let data = listData.data ?? [];

    if (searchText.trim()) {
      const s = searchText.toLowerCase();
      data = data.filter(
        (a) =>
          a.symbol.toLowerCase().includes(s) || a.name.toLowerCase().includes(s)
      );
    }

    return data;
  }, [listData.data, searchText]);

  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAssets.slice(start, start + pageSize);
  }, [filteredAssets, currentPage, pageSize]);

  const columns: TableColumnsType<AdminAsset> = [
    { title: 'Symbol', dataIndex: 'symbol', width: 140, fixed: 'left' },
    { title: 'Name', dataIndex: 'name', width: 180 },
    { title: 'Category ID', dataIndex: 'categoryId', width: 140 },
    { title: 'Digit', dataIndex: 'digit', width: 90 },
    { title: 'Spread', dataIndex: 'spread', width: 120 },
    { title: 'Trade', dataIndex: 'trade', width: 90 },
    { title: 'Max Leverage', dataIndex: 'maxLeverage', width: 130 },
    { title: 'Min Trade Size', dataIndex: 'minTradeSize', width: 130 },
    { title: 'Max Trade Size', dataIndex: 'maxTradeSize', width: 130 },
    { title: 'Volume Step', dataIndex: 'volumeStep', width: 120 },
    { title: 'Contract Size', dataIndex: 'contractSize', width: 120 },
    { title: 'Pip Size', dataIndex: 'pipSize', width: 110 },
    { title: 'Min Spread', dataIndex: 'minSpread', width: 110 },
    { title: 'Spread Multiplier', dataIndex: 'spreadMultiplier', width: 150 },
    {
      title: 'TPSL Spread Multiplier',
      dataIndex: 'tpslSpreadMultiplier',
      width: 170,
    },
    { title: 'Margin Currency', dataIndex: 'marginCurrency', width: 140 },
    { title: 'Profit Currency', dataIndex: 'profitCurrency', width: 130 },
    {
      title: 'Active',
      dataIndex: 'isActive',
      width: 100,
      render: (v: boolean) => (v ? 'Yes' : 'No'),
    },
    {
      title: 'Updated At',
      dataIndex: 'updatedAt',
      width: 180,
      render: (v: string) => formatDate(v),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          size="small"
          type="primary"
          icon={<EditOutlined />}
          onClick={() => openEditModal(record)}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div>
      {contextHolder}
      <Helmet>
        <title>Admin Assets Dashboard</title>
      </Helmet>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Flex vertical gap={16}>
              <Space wrap>
                <Input
                  value={searchText}
                  placeholder="Search by symbol or name"
                  prefix={<SearchOutlined />}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ width: 300 }}
                  allowClear
                />
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => void fetchAssets()}
                >
                  Refresh
                </Button>
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  loading={loading}
                  onClick={() => void handleReloadConfig()}
                >
                  Reload Assets Config
                </Button>
              </Space>

              {error ? (
                <Alert
                  type="error"
                  showIcon
                  message="Cannot load assets"
                  description={error}
                />
              ) : loading ? (
                <Loader />
              ) : (
                <>
                  <ConfigProvider
                    theme={{
                      components: {
                        Table: {
                          headerBg: token.colorBgContainer,
                        },
                      },
                    }}
                  >
                    <style>{`
                    .admin-assets-table .ant-table-thead > tr > th {
                      z-index: 10 !important;
                    }
                    .admin-assets-table .ant-table-thead > tr > th:first-child,
                    .admin-assets-table .ant-table-thead > tr > th.ant-table-cell-fix-left,
                    .admin-assets-table .ant-table-thead > tr > th.ant-table-cell-fix-left-last {
                      position: sticky !important;
                      z-index: 50 !important;
                      background-color: ${token.colorBgContainer} !important;
                    }
                    .admin-assets-table .ant-table-thead > tr > th.ant-table-cell-fix-right,
                    .admin-assets-table .ant-table-thead > tr > th.ant-table-cell-fix-right-first {
                      position: sticky !important;
                      z-index: 20 !important;
                      background-color: ${token.colorBgContainer} !important;
                    }
                    .admin-assets-table .ant-table-tbody > tr > td.ant-table-cell-fix-left,
                    .admin-assets-table .ant-table-tbody > tr > td.ant-table-cell-fix-left-last,
                    .admin-assets-table .ant-table-tbody > tr > td.ant-table-cell-fix-right,
                    .admin-assets-table .ant-table-tbody > tr > td.ant-table-cell-fix-right-first {
                      position: sticky !important;
                      z-index: 2 !important;
                      background-color: ${token.colorBgContainer};
                    }
                  `}</style>
                    <Table
                      className="admin-assets-table"
                      rowKey="id"
                      columns={columns}
                      dataSource={paginatedAssets}
                      pagination={false}
                      scroll={{ x: 3000 }}
                      sticky
                    />
                  </ConfigProvider>

                  <Flex justify="flex-end">
                    <Pagination
                      current={currentPage}
                      pageSize={pageSize}
                      total={filteredAssets.length}
                      onChange={(page, size) => {
                        setCurrentPage(page);
                        setPageSize(size);
                      }}
                      showSizeChanger
                      showQuickJumper
                    />
                  </Flex>
                </>
              )}
            </Flex>
          </Card>
        </Col>
      </Row>

      <Modal
        title={`Edit Asset - ${selectedAsset?.symbol || ''}`}
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false);
          setSelectedAsset(null);
          form.resetFields();
        }}
        onOk={() => void handleSave()}
        confirmLoading={saving}
        width={920}
      >
        <Form form={form} layout="vertical"></Form>
      </Modal>
    </div>
  );
};
