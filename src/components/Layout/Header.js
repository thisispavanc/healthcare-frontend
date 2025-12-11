import React from 'react';
import { Layout, Menu, Avatar, Dropdown, Space, Typography, Badge } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';

const { Header } = Layout;
const { Text } = Typography;

const AppHeader = ({ collapsed, toggleSidebar }) => {
  const { user, logout } = useAuth();

  const userMenu = (
    <Menu
      items={[
        {
          key: 'profile',
          icon: <UserOutlined />,
          label: 'Profile',
        },
        {
          key: 'settings',
          icon: <SettingOutlined />,
          label: 'Settings',
        },
        {
          type: 'divider',
        },
        {
          key: 'logout',
          icon: <LogoutOutlined />,
          label: 'Logout',
          onClick: logout,
        },
      ]}
    />
  );

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#f50';
      case 'clinician':
        return '#108ee9';
      case 'read-only':
        return '#87d068';
      default:
        return '#999';
    }
  };

  const getRoleDisplay = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'clinician':
        return 'Clinician';
      case 'read-only':
        return 'Read Only';
      default:
        return role;
    }
  };

  return (
    <Header className="flex items-center justify-between px-6 bg-white border-b border-gray-200">
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </button>
        <div className="flex items-center">
          <h1 className="text-xl font-semibold text-gray-800 m-0">
            PAA Healthcare System
          </h1>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <Badge count={3} size="small">
          <BellOutlined className="text-lg text-gray-600 hover:text-blue-600 cursor-pointer" />
        </Badge>

        <Dropdown overlay={userMenu} placement="bottomRight" trigger={['click']}>
          <div className="flex items-center cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
            <Avatar
              size="small"
              icon={<UserOutlined />}
              className="mr-2"
              style={{ backgroundColor: getRoleColor(user?.role) }}
            />
            <Space direction="vertical" size={0}>
              <Text className="text-sm font-medium text-gray-800">
                {user?.first_name} {user?.last_name}
              </Text>
              <Text className="text-xs text-gray-500">
                {getRoleDisplay(user?.role)}
              </Text>
            </Space>
          </div>
        </Dropdown>
      </div>
    </Header>
  );
};

export default AppHeader;