import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Alert, Typography, Divider } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const { Title, Text } = Typography;

const Login = () => {
  const [form] = Form.useForm();
  const [loginType, setLoginType] = useState('admin');
  const { login, isAuthenticated, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const onFinish = async (values) => {
    const result = await login(values);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const quickLogin = (type) => {
    const credentials = {
      admin: { username: 'admin', password: 'Admin123!' },
      doctor: { username: 'doctor', password: 'Clinician123!' },
      nurse: { username: 'nurse', password: 'Clinician123!' },
      viewer: { username: 'viewer', password: 'ReadOnly123!' },
    };

    form.setFieldsValue(credentials[type]);
    setLoginType(type);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <LoginOutlined className="text-white text-2xl" />
            </div>
            <Title level={2} className="text-gray-800 mb-2">
              PAA Healthcare System
            </Title>
            <Text className="text-gray-500">Sign in to your account</Text>
          </div>

          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              closable
              onClose={clearError}
              className="mb-6"
            />
          )}

          <Form
            form={form}
            name="login"
            onFinish={onFinish}
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Please input your username!' }]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="Username"
                className="rounded-lg"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please input your password!' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="Password"
                className="rounded-lg"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="w-full h-12 text-lg font-medium rounded-lg bg-blue-600 border-blue-600 hover:bg-blue-700"
              >
                Sign In
              </Button>
            </Form.Item>
          </Form>

          <Divider>Quick Login (Demo)</Divider>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => quickLogin('admin')}
              className={`h-10 rounded-lg ${loginType === 'admin' ? 'bg-red-50 border-red-300 text-red-700' : ''}`}
            >
              Admin
            </Button>
            <Button
              onClick={() => quickLogin('doctor')}
              className={`h-10 rounded-lg ${loginType === 'doctor' ? 'bg-blue-50 border-blue-300 text-blue-700' : ''}`}
            >
              Doctor
            </Button>
            <Button
              onClick={() => quickLogin('nurse')}
              className={`h-10 rounded-lg ${loginType === 'nurse' ? 'bg-green-50 border-green-300 text-green-700' : ''}`}
            >
              Nurse
            </Button>
            <Button
              onClick={() => quickLogin('viewer')}
              className={`h-10 rounded-lg ${loginType === 'viewer' ? 'bg-gray-50 border-gray-300 text-gray-700' : ''}`}
            >
              Viewer
            </Button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500">
            <div>Demo Credentials:</div>
            <div>Admin: admin / Admin123!</div>
            <div>Doctor: doctor / Clinician123!</div>
            <div>Others: See quick login buttons</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;