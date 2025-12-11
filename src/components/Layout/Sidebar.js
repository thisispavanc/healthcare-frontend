import React from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  UserOutlined,
  MedicineBoxOutlined,
  CalendarOutlined,
  HeartOutlined,
  FileTextOutlined,
  AuditOutlined,
  TeamOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';

const { Sider } = Layout;

const Sidebar = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/patients',
      icon: <UserOutlined />,
      label: 'Patients',
    },
    {
      key: '/visits',
      icon: <CalendarOutlined />,
      label: 'Visits',
    },
    {
      key: '/medications',
      icon: <MedicineBoxOutlined />,
      label: 'Medications',
    },
    {
      key: '/allergies',
      icon: <HeartOutlined />,
      label: 'Allergies',
    },
  ];

  // Add admin-only menu items
  if (user?.role === 'admin') {
    menuItems.push(
      {
        type: 'divider',
      },
      {
        key: '/users',
        icon: <TeamOutlined />,
        label: 'User Management',
      },
      {
        key: '/audit',
        icon: <AuditOutlined />,
        label: 'Audit Logs',
      }
    );
  }

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      className="bg-white"
      width={250}
    >
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
            <HeartOutlined className="text-white text-lg" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-lg font-bold text-gray-800 m-0">PAA</h2>
              <p className="text-xs text-gray-500 m-0">Healthcare</p>
            </div>
          )}
        </div>
      </div>
      
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        className="border-r-0"
        style={{ height: 'calc(100vh - 80px)' }}
      />
    </Sider>
  );
};

export default Sidebar;