import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Col,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import { adminOnboardingService } from '../../services/admin-onboarding';
import { AdminOnboardingListResponse } from '../../types/api/adminOnboarding.types';

const formatDate = (value?: string | null): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('vi-VN');
};

const STATUS_META: Record<string, { label: string; color: string }> = {
  pending: { label: 'Chờ duyệt', color: 'gold' },
  approved: { label: 'Đã duyệt', color: 'green' },
  rejected: { label: 'Từ chối', color: 'red' },
};

export const AdminOnboardingDashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [messageApi, contextHolder] = message.useMessage();

  // State
  const [data, setData] = useState<AdminOnboardingListResponse>({
    data: [],
    total: 0,
    page: 1,
  });
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [tokenizeModalVisible, setTokenizeModalVisible] = useState(false);
  const [statusForm] = Form.useForm();
  const [tokenizeForm] = Form.useForm();

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const result = await adminOnboardingService.list();
      setData(result);
    } catch (error) {
      messageApi.error('Lỗi khi tải dữ liệu');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, messageApi]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = async (values: any) => {
    if (!selectedRecord) return;

    try {
      await adminOnboardingService.updateStatus(selectedRecord.id, {
        status: values.status,
        reason: values.reason,
      });
      messageApi.success('Cập nhật trạng thái thành công');
      setStatusModalVisible(false);
      statusForm.resetFields();
      fetchData();
    } catch (error) {
      messageApi.error('Cập nhật trạng thái thất bại');
      console.error(error);
    }
  };

  const handleTokenize = async (values: any) => {
    if (!selectedRecord) return;

    try {
      await adminOnboardingService.tokenize(selectedRecord.id, {
        amount: Number(values.amount),
      });
      messageApi.success('Đúc token thành công');
      setTokenizeModalVisible(false);
      tokenizeForm.resetFields();
      fetchData();
    } catch (error) {
      messageApi.error('Đúc token thất bại');
      console.error(error);
    }
  };

  const columns: TableColumnsType = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (text) => <Typography.Text ellipsis>{text}</Typography.Text>,
    },
    {
      title: 'Tên tài sản',
      dataIndex: 'assetName',
      key: 'assetName',
    },
    {
      title: 'User ID',
      dataIndex: 'userId',
      key: 'userId',
      render: (text) => <Typography.Text ellipsis>{text}</Typography.Text>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={STATUS_META[status]?.color || 'default'}>
          {STATUS_META[status]?.label || status}
        </Tag>
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: formatDate,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            onClick={() => {
              setSelectedRecord(record);
              setStatusModalVisible(true);
            }}
          >
            Duyệt
          </Button>
          {record.status === 'approved' && (
            <Button
              type="default"
              size="small"
              onClick={() => {
                setSelectedRecord(record);
                setTokenizeModalVisible(true);
              }}
            >
              Đúc Token
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const filteredData = data.data.filter(
    (item) =>
      (item.assetName ?? '')
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (item.userId ?? '').toLowerCase().includes(searchText.toLowerCase())
  );

  if (authLoading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Quản lý Tiếp nhận Tài sản - Admin Dashboard</title>
      </Helmet>
      {contextHolder}

      <Card>
        <Flex vertical gap="large">
          {/* Header */}
          <Flex justify="space-between" align="center">
            <Typography.Title level={2} style={{ margin: 0 }}>
              Quản lý Tiếp nhận Tài sản
            </Typography.Title>
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={fetchData}
              loading={loading}
            >
              Làm mới
            </Button>
          </Flex>

          {/* Filters */}
          <Row gutter={[16, 16]}>
            <Col flex="auto">
              <Input
                placeholder="Tìm kiếm tên tài sản hoặc User ID..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </Col>
          </Row>

          {/* Table */}
          <Table
            columns={columns}
            dataSource={filteredData}
            loading={loading}
            rowKey="id"
            pagination={{
              current: currentPage,
              pageSize: 10,
              total: filteredData.length,
              onChange: setCurrentPage,
            }}
          />
        </Flex>
      </Card>

      {/* Status Change Modal */}
      <Modal
        title="Cập nhật trạng thái"
        open={statusModalVisible}
        onOk={() => statusForm.submit()}
        onCancel={() => {
          setStatusModalVisible(false);
          statusForm.resetFields();
        }}
      >
        <Form
          form={statusForm}
          layout="vertical"
          onFinish={handleStatusChange}
        >
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
          >
            <select defaultValue="approved">
              <option value="approved">Duyệt</option>
              <option value="rejected">Từ chối</option>
            </select>
          </Form.Item>
          <Form.Item name="reason" label="Lý do (nếu từ chối)">
            <Input.TextArea rows={3} placeholder="Nhập lý do từ chối..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Tokenize Modal */}
      <Modal
        title="Đúc Token"
        open={tokenizeModalVisible}
        onOk={() => tokenizeForm.submit()}
        onCancel={() => {
          setTokenizeModalVisible(false);
          tokenizeForm.resetFields();
        }}
      >
        <Form
          form={tokenizeForm}
          layout="vertical"
          onFinish={handleTokenize}
        >
          <Form.Item
            name="amount"
            label="Số lượng token"
            rules={[
              { required: true, message: 'Vui lòng nhập số lượng' },
              {
                pattern: /^\d+(\.\d+)?$/,
                message: 'Vui lòng nhập số hợp lệ',
              },
            ]}
          >
            <Input placeholder="Nhập số lượng token..." />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
