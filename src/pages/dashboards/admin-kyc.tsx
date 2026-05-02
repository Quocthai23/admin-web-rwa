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
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import { adminKycService } from '../../services/admin-kyc';
import { KycRequestListResponse } from '../../types/api/adminKyc.types';

const formatDate = (value: string): string => {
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

export const AdminKycDashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [messageApi, contextHolder] = message.useMessage();

  // State
  const [data, setData] = useState<KycRequestListResponse>({
    data: [],
    total: 0,
    page: 1,
  });
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [actionForm] = Form.useForm();

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const result = await adminKycService.getRequests();
      setData(result);
    } catch (error) {
      messageApi.error('Lỗi khi tải dữ liệu KYC');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, messageApi]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = async (values: any) => {
    if (!selectedRecord) return;

    try {
      await adminKycService.approve(selectedRecord.userId, {
        approvalNotes: values.notes,
      });
      messageApi.success('Duyệt KYC thành công');
      setActionModalVisible(false);
      actionForm.resetFields();
      fetchData();
    } catch (error) {
      messageApi.error('Duyệt KYC thất bại');
      console.error(error);
    }
  };

  const handleReject = async (values: any) => {
    if (!selectedRecord) return;

    try {
      await adminKycService.reject(selectedRecord.userId, {
        reason: values.reason,
      });
      messageApi.success('Từ chối KYC thành công');
      setActionModalVisible(false);
      actionForm.resetFields();
      fetchData();
    } catch (error) {
      messageApi.error('Từ chối KYC thất bại');
      console.error(error);
    }
  };

  const columns: TableColumnsType = [
    {
      title: 'User ID',
      dataIndex: 'userId',
      key: 'userId',
      width: 150,
      render: (text) => <Typography.Text ellipsis>{text}</Typography.Text>,
    },
    {
      title: 'Tên người dùng',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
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
      title: 'Ngày gửi',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: formatDate,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      render: (_, record) => {
        if (record.status !== 'pending') {
          return <Typography.Text type="secondary">Đã xử lý</Typography.Text>;
        }

        return (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setSelectedRecord(record);
                setActionType('approve');
                setActionModalVisible(true);
              }}
            >
              Duyệt
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={() => {
                setSelectedRecord(record);
                setActionType('reject');
                setActionModalVisible(true);
              }}
            >
              Từ chối
            </Button>
          </Space>
        );
      },
    },
  ];

  const filteredData = data.data.filter(
    (item) =>
      item.userName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.email.toLowerCase().includes(searchText.toLowerCase()) ||
      item.userId.toLowerCase().includes(searchText.toLowerCase())
  );

  if (authLoading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Quản lý KYC - Admin Dashboard</title>
      </Helmet>
      {contextHolder}

      <Card>
        <Flex vertical gap="large">
          {/* Header */}
          <Flex justify="space-between" align="center">
            <Typography.Title level={2} style={{ margin: 0 }}>
              Quản lý Xác minh Định danh (KYC)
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
                placeholder="Tìm kiếm theo tên, email hoặc User ID..."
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
            rowKey="userId"
            pagination={{
              current: currentPage,
              pageSize: 10,
              total: filteredData.length,
              onChange: setCurrentPage,
            }}
          />
        </Flex>
      </Card>

      {/* Action Modal */}
      <Modal
        title={actionType === 'approve' ? 'Duyệt KYC' : 'Từ chối KYC'}
        open={actionModalVisible}
        onOk={() => actionForm.submit()}
        onCancel={() => {
          setActionModalVisible(false);
          actionForm.resetFields();
        }}
        okText={actionType === 'approve' ? 'Duyệt' : 'Từ chối'}
        okType={actionType === 'approve' ? 'primary' : 'danger'}
      >
        <Form
          form={actionForm}
          layout="vertical"
          onFinish={
            actionType === 'approve' ? handleApprove : handleReject
          }
        >
          {actionType === 'approve' ? (
            <Form.Item name="notes" label="Ghi chú">
              <Input.TextArea
                rows={3}
                placeholder="Ghi chú xác minh (tùy chọn)..."
              />
            </Form.Item>
          ) : (
            <Form.Item
              name="reason"
              label="Lý do từ chối"
              rules={[{ required: true, message: 'Vui lòng nhập lý do' }]}
            >
              <Input.TextArea rows={3} placeholder="Nhập lý do từ chối..." />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
};
