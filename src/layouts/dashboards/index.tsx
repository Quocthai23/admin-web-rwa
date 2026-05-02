import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Layout, Menu, theme, Dropdown, Button, Avatar } from 'antd';
import {
  UserOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  SecurityScanOutlined,
  DollarOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks';

const { Sider, Content, Header } = Layout;

export const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed] = useState(false);
  const { user, logout } = useAuth();
  const {
    token: { colorBgContainer, borderRadius },
  } = theme.useToken();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth/signin');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  useEffect(() => {
    console.log('[DashboardLayout] Mounted');
    return () => {
      console.log('[DashboardLayout] Unmounting');
    };
  }, []);

  useEffect(() => {
    console.log('[DashboardLayout] Location changed to:', location.pathname);
  }, [location.pathname]);

  const getSelectedKey = () => {
    if (location.pathname.includes('admin-users')) return 'admin-users';
    if (location.pathname.includes('admin-assets')) return 'admin-assets';
    if (location.pathname.includes('admin-onboarding')) return 'admin-onboarding';
    if (location.pathname.includes('admin-kyc')) return 'admin-kyc';
    if (location.pathname.includes('admin-payment')) return 'admin-payment';
    if (location.pathname.includes('admin-commissions')) return 'admin-commissions';
    if (location.pathname.includes('admin-redemptions')) return 'admin-redemptions';
    if (location.pathname.includes('support')) return 'support';
    return 'admin-users';
  };

  const menuItems = [
    {
      key: 'admin-users',
      icon: <UserOutlined />,
      label: 'Users',
      onClick: () => navigate('/dashboards/admin-users'),
    },
    {
      key: 'admin-assets',
      icon: <AppstoreOutlined />,
      label: 'Assets',
      onClick: () => navigate('/dashboards/admin-assets'),
    },
    {
      key: 'admin-onboarding',
      icon: <FileTextOutlined />,
      label: 'Onboarding',
      onClick: () => navigate('/dashboards/admin-onboarding'),
    },
    {
      key: 'admin-kyc',
      icon: <SecurityScanOutlined />,
      label: 'KYC',
      onClick: () => navigate('/dashboards/admin-kyc'),
    },
    {
      key: 'admin-payment',
      icon: <CreditCardOutlined />,
      label: 'Payment',
      onClick: () => navigate('/dashboards/admin-payment'),
    },
    {
      key: 'admin-commissions',
      icon: <DollarOutlined />,
      label: 'Commissions',
      onClick: () => navigate('/dashboards/admin-commissions'),
    },
    {
      key: 'admin-redemptions',
      icon: <SwapOutlined />,
      label: 'Redemptions',
      onClick: () => navigate('/dashboards/admin-redemptions'),
    },
    {
      key: 'support',
      icon: <CustomerServiceOutlined />,
      label: 'Support',
      onClick: () => navigate('/dashboards/support'),
    },
  ];

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: () => void handleLogout(),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        style={{ background: colorBgContainer }}
      >
        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            fontWeight: 'bold',
            fontSize: '18px',
            marginBottom: '20px',
          }}
        >
          {!collapsed && 'Admin'}
        </div>
        <Menu
          mode="inline"
          defaultSelectedKeys={[getSelectedKey()]}
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          style={{ border: 'none' }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: colorBgContainer,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          {user && (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button
                type="text"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Avatar
                  style={{ backgroundColor: '#1890ff' }}
                  icon={<UserOutlined />}
                />
                {user.email || 'User'}
              </Button>
            </Dropdown>
          )}
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadius,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
