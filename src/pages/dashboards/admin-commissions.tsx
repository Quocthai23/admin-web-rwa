import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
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
  DollarOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import { adminCommissionsService } from '../../services/admin-commissions';
import {
  CommissionConfigListResponse,
  CommissionConfig,
  DistributeDividendsPayload,
} from '../../types/api/adminCommissions.types';

const formatDate = (value: string): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('vi-VN');
};

const formatRate = (rate: number): string => {
  return `${(rate * 100).toFixed(4)}%`;
};

export const AdminCommissionsDashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [messageApi, contextHolder] = message.useMessage();

  // Commissions State
  const [commissions, setCommissions] = useState<CommissionConfigListResponse>({
    data: [],
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState<CommissionConfig | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm] = Form.useForm();

  // Dividends State
  const [dividendModalVisible, setDividendModalVisible] = useState(false);
  const [dividendForm] = Form.useForm();
  const [distributingDividend, setDistributingDividend] = useState(false);

  const fetchCommissions = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const result = await adminCommissionsService.getConfig();
      setCommissions(result);
    } catch (error) {
      messageApi.error('Lỗi khi tải cấu hình hoa hồng');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, messageApi]);

  useEffect(() => {
    fetchCommissions();
  }, [fetchCommissions]);

  const handleEditCommission = async (values: any) => {
    if (!editingRecord) return;

    try {
      await adminCommissionsService.updateConfig(editingRecord.eventType, {
        rate: values.rate / 100,
        description: values.description,
      });
      messageApi.success('Cập nhật hoa hồng thành công');
      setEditModalVisible(false);
      editForm.resetFields();
      fetchCommissions();
    } catch (error) {
      messageApi.error('Cập nhật hoa hồng thất bại');
      console.error(error);
    }
  };

  const handleDistributeDividends = async (values: any) => {
    setDistributingDividend(true);
    try {
      const payload: DistributeDividendsPayload = {
        assetId: values.assetId,
        amount: Number(values.amount),
        distributionDate: values.distributionDate,
      };

      await adminCommissionsService.distributeDividends(payload);
      messageApi.success('Chia cổ tức thành công');
      setDividendModalVisible(false);
      dividendForm.resetFields();
    } catch (error) {
      messageApi.error('Chia cổ tức thất bại');
      console.error(error);
    } finally {
      setDistributingDividend(false);
    }
  };

  const commissionColumns: TableColumnsType = [
    {
      title: 'Loại sự kiện',
      dataIndex: 'eventType',
      key: 'eventType',
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Tỷ lệ hoa hồng',
      dataIndex: 'rate',
      key: 'rate',
      render: (rate: number) => (
        <Typography.Text strong>{formatRate(rate)}</Typography.Text>
      ),
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      render: (text) => text || <Typography.Text type="secondary">-</Typography.Text>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 150,
      render: (_, record: CommissionConfig) => (
        <Button
          type="primary"
          size="small"
          icon={<EditOutlined />}
          onClick={() => {
            setEditingRecord(record);
            editForm.setFieldsValue({
              rate: record.rate * 100,
              description: record.description,
            });
            setEditModalVisible(true);
          }}
        >
          Sửa
        </Button>
      ),
    },
  ];

  if (authLoading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Quản lý Hoa hồng & Cổ tức - Admin Dashboard</title>
      </Helmet>
      {contextHolder}

      <Flex vertical gap="large">
        {/* Commissions Section */}
        <Card>
          <Flex vertical gap="large">
            {/* Header */}
            <Flex justify="space-between" align="center">
              <Typography.Title level={2} style={{ margin: 0 }}>
                Cấu hình Hoa hồng
              </Typography.Title>
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={fetchCommissions}
                loading={loading}
              >
                Làm mới
              </Button>
            </Flex>

            {/* Commissions Table */}
            <Table
              columns={commissionColumns}
              dataSource={commissions.data}
              loading={loading}
              rowKey="eventType"
              pagination={false}
            />
          </Flex>
        </Card>

        {/* Dividends Section */}
        <Card>
          <Flex vertical gap="large">
            {/* Header */}
            <Flex justify="space-between" align="center">
              <Typography.Title level={2} style={{ margin: 0 }}>
                Phân phối Cổ tức
              </Typography.Title>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setDividendModalVisible(true);
                  dividendForm.resetFields();
                }}
              >
                Tạo phân phối
              </Button>
            </Flex>

            <Typography.Paragraph type="secondary">
              Sử dụng chức năng này để tạo lệnh chia cổ tức cho những người nắm giữ token
            </Typography.Paragraph>
          </Flex>
        </Card>
      </Flex>

      {/* Edit Commission Modal */}
      <Modal
        title="Cập nhật tỷ lệ hoa hồng"
        open={editModalVisible}
        onOk={() => editForm.submit()}
        onCancel={() => {
          setEditModalVisible(false);
          editForm.resetFields();
          setEditingRecord(null);
        }}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditCommission}
        >
          <Form.Item
            name="rate"
            label="Tỷ lệ hoa hồng (%)"
            rules={[
              { required: true, message: 'Vui lòng nhập tỷ lệ' },
              {
                type: 'number',
                min: 0,
                max: 100,
                message: 'Tỷ lệ phải từ 0 đến 100',
              },
            ]}
          >
            <InputNumber
              step={0.01}
              precision={4}
              min={0}
              max={100}
              placeholder="Nhập tỷ lệ %"
            />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} placeholder="Mô tả (tùy chọn)..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Distribute Dividend Modal */}
      <Modal
        title="Phân phối Cổ tức"
        open={dividendModalVisible}
        onOk={() => dividendForm.submit()}
        onCancel={() => {
          setDividendModalVisible(false);
          dividendForm.resetFields();
        }}
        confirmLoading={distributingDividend}
      >
        <Form
          form={dividendForm}
          layout="vertical"
          onFinish={handleDistributeDividends}
        >
          <Form.Item
            name="assetId"
            label="Asset ID"
            rules={[{ required: true, message: 'Vui lòng chọn Asset' }]}
          >
            <Input placeholder="Nhập Asset ID..." />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Số lượng cổ tức"
            rules={[
              { required: true, message: 'Vui lòng nhập số lượng' },
              {
                pattern: /^\d+(\.\d+)?$/,
                message: 'Vui lòng nhập số hợp lệ',
              },
            ]}
          >
            <InputNumber
              step={0.01}
              precision={8}
              placeholder="Nhập số lượng..."
            />
          </Form.Item>
          <Form.Item
            name="distributionDate"
            label="Ngày phân phối"
            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
          >
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
