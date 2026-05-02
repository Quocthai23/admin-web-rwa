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
  Select,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import { adminRedemptionService } from '../../services/admin-redemptions';
import { RedemptionListResponse } from '../../types/api/adminRedemption.types';

const formatDate = (value: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('vi-VN');
};

const STATUS_META: Record<string, { label: string; color: string }> = {
  pending: { label: 'Chờ xử lý', color: 'gold' },
  processing: { label: 'Đang xử lý', color: 'blue' },
  completed: { label: 'Hoàn tất', color: 'green' },
  failed: { label: 'Thất bại', color: 'red' },
};

export const AdminRedemptionsDashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [messageApi, contextHolder] = message.useMessage();

  // State
  const [data, setData] = useState<RedemptionListResponse>({
    data: [],
    total: 0,
    page: 1,
  });
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [updateForm] = Form.useForm();

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const result = await adminRedemptionService.list();
      setData(result);
    } catch (error) {
      messageApi.error('Lỗi khi tải dữ liệu chuộc tài sản');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, messageApi]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateStatus = async (values: any) => {
    if (!selectedRecord) return;

    try {
      await adminRedemptionService.update(selectedRecord.id, {
        status: values.status,
        notes: values.notes,
      });
      messageApi.success('Cập nhật trạng thái thành công');
      setActionModalVisible(false);
      updateForm.resetFields();
      fetchData();
    } catch (error) {
      messageApi.error('Cập nhật trạng thái thất bại');
      console.error(error);
    }
  };

  const handleComplete = async (record: any) => {
    Modal.confirm({
      title: 'Hoàn tất chuộc tài sản',
      content:
        'Hành động này sẽ đốt token và đóng dự án. Bạn chắc chắn muốn tiếp tục?',
      okText: 'Xác nhận',
      cancelText: 'Hủy',
      danger: true,
      onOk: async () => {
        try {
          await adminRedemptionService.complete(record.id);
          messageApi.success('Hoàn tất chuộc tài sản thành công');
          fetchData();
        } catch (error) {
          messageApi.error('Hoàn tất chuộc tài sản thất bại');
          console.error(error);
        }
      },
    });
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
      title: 'User ID',
      dataIndex: 'userId',
      key: 'userId',
      render: (text) => <Typography.Text ellipsis>{text}</Typography.Text>,
    },
    {
      title: 'Asset ID',
      dataIndex: 'assetId',
      key: 'assetId',
    },
    {
      title: 'Số Token',
      dataIndex: 'tokenAmount',
      key: 'tokenAmount',
      render: (amount?: number) => (
        <Typography.Text>
          {typeof amount === 'number' ? amount.toLocaleString() : '-'}
        </Typography.Text>
      ),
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
      width: 250,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            onClick={() => {
              setSelectedRecord(record);
              updateForm.setFieldsValue({
                status: record.status,
              });
              setActionModalVisible(true);
            }}
          >
            Cập nhật
          </Button>
          {record.status === 'processing' && (
            <Button
              type="default"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleComplete(record)}
            >
              Hoàn tất
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const filteredData = data.data.filter(
    (item) =>
      item.id.toLowerCase().includes(searchText.toLowerCase()) ||
      item.userId.toLowerCase().includes(searchText.toLowerCase()) ||
      item.assetId.toLowerCase().includes(searchText.toLowerCase())
  );

  if (authLoading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Quản lý Chuộc tài sản - Admin Dashboard</title>
      </Helmet>
      {contextHolder}

      <Card>
        <Flex vertical gap="large">
          {/* Header */}
          <Flex justify="space-between" align="center">
            <Typography.Title level={2} style={{ margin: 0 }}>
              Quản lý Chuộc lại Tài sản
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
                placeholder="Tìm kiếm theo ID, User ID hoặc Asset ID..."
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

      {/* Update Status Modal */}
      <Modal
        title="Cập nhật trạng thái chuộc tài sản"
        open={actionModalVisible}
        onOk={() => updateForm.submit()}
        onCancel={() => {
          setActionModalVisible(false);
          updateForm.resetFields();
          setSelectedRecord(null);
        }}
      >
        <Form
          form={updateForm}
          layout="vertical"
          onFinish={handleUpdateStatus}
        >
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
          >
            <Select>
              <Select.Option value="pending">Chờ xử lý</Select.Option>
              <Select.Option value="processing">Đang xử lý</Select.Option>
              <Select.Option value="completed">Hoàn tất</Select.Option>
              <Select.Option value="failed">Thất bại</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="Ghi chú">
            <Input.TextArea
              rows={3}
              placeholder="Ghi chú về quá trình bàn giao tài sản pháp lý..."
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
