import {
  Alert,
  Button,
  Checkbox,
  Col,
  Flex,
  Form,
  FormProps,
  Input,
  message,
  Row,
  Switch,
  theme,
  Tooltip,
  Typography,
} from 'antd';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import { PATH_DASHBOARD } from '../../constants';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../redux/theme/themeSlice';
import { RootState } from '../../redux/store';
import { useAuth } from '../../hooks';
import { handleApiError } from '../../services/api/apiClient';

const { Title } = Typography;

type FieldType = {
  email?: string;
  password?: string;
  remember?: boolean;
};

export const SignInPage = () => {
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const isMobile = useMediaQuery({ maxWidth: 769 });
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { mytheme } = useSelector((state: RootState) => state.theme);
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFinish = async (values: FieldType) => {
    setLoading(true);
    setError(null);

    try {
      // Call the real authentication API
      await login({
        email: values.email || '',
        password: values.password || '',
      });

      message.success('Login successful! Welcome back.');

      // Redirect to the page they were trying to access, or dashboard
      const from = location.state?.from?.pathname || PATH_DASHBOARD.adminUsers;
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      const fallbackMessage = 'Invalid email or password. Please try again.';
      const directMessage =
        err instanceof Error && err.message ? err.message : null;
      const apiError = handleApiError(err);
      const finalMessage = directMessage || apiError.message || fallbackMessage;

      setError(finalMessage);
      message.error(finalMessage);
    } finally {
      setLoading(false);
    }
  };

  const onFinishFailed: FormProps<FieldType>['onFinishFailed'] = (
    errorInfo
  ) => {
    console.log('Failed:', errorInfo);
  };

  return (
    <Row
      style={{
        width: '100%',
        height: isMobile ? 'auto' : '100vh',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div
        style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}
      >
        <Tooltip title="Toggle theme">
          <Switch
            checkedChildren={<MoonOutlined />}
            unCheckedChildren={<SunOutlined />}
            checked={mytheme === 'dark'}
            onClick={() => dispatch(toggleTheme())}
          />
        </Tooltip>
      </div>

      <Col xs={24} lg={24} style={{ height: '100%' }}>
        <Flex
          vertical
          align="center"
          justify="center"
          gap="middle"
          style={{
            height: '100%',
            padding: '2rem',
            background: colorBgContainer,
            overflow: 'auto',
          }}
        >
          <div style={{ width: '100%', maxWidth: 400 }}>
            <Title className="m-0" style={{ textAlign: 'center' }}>
              Login
            </Title>

            {error && (
              <Alert
                message="Login Failed"
                description={error}
                type="error"
                closable
                onClose={() => setError(null)}
                style={{ width: '100%' }}
              />
            )}
            <Form
              name="sign-up-form"
              layout="vertical"
              labelCol={{ span: 24 }}
              wrapperCol={{ span: 24 }}
              initialValues={{
                email: '',
                password: '',
                remember: true,
              }}
              onFinish={onFinish}
              onFinishFailed={onFinishFailed}
              autoComplete="off"
              requiredMark={false}
            >
              <Row gutter={[8, 0]}>
                <Col xs={24}>
                  <Form.Item<FieldType>
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Please input your email' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item<FieldType>
                    label="Password"
                    name="password"
                    rules={[
                      {
                        required: true,
                        message: 'Please input your password!',
                      },
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item<FieldType> name="remember" valuePropName="checked">
                    <Checkbox>Remember me</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Flex align="center" justify="center">
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="middle"
                    loading={loading}
                  >
                    Continue
                  </Button>
                </Flex>
              </Form.Item>
            </Form>
          </div>
        </Flex>
      </Col>
    </Row>
  );
};
