import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Table, Tag, Avatar, Progress, Alert } from 'antd';
import {
  UserOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  HeartOutlined,
  RiseOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalVisits: 0,
    totalMedications: 0,
    totalAllergies: 0,
  });
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch patients data
      const patientsResponse = await api.get(`${API_ENDPOINTS.PATIENTS}?limit=5`);
      const patients = patientsResponse.data.data || [];
      
      setRecentPatients(patients);
      setStats({
        totalPatients: patientsResponse.data.pagination?.total || 0,
        totalVisits: Math.floor(Math.random() * 150) + 50, // Mock data
        totalMedications: Math.floor(Math.random() * 300) + 100, // Mock data
        totalAllergies: Math.floor(Math.random() * 50) + 20, // Mock data
      });
      
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const patientColumns = [
    {
      title: 'Patient',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className="flex items-center">
          <Avatar icon={<UserOutlined />} className="mr-3" />
          <div>
            <div className="font-medium">
              {record.first_name} {record.last_name}
            </div>
            <div className="text-sm text-gray-500">MRN: {record.mrn}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Age',
      dataIndex: 'dob',
      key: 'age',
      render: (dob) => {
        if (!dob) return 'N/A';
        const age = new Date().getFullYear() - new Date(dob).getFullYear();
        return age;
      },
    },
    {
      title: 'Gender',
      dataIndex: 'gender',
      key: 'gender',
      render: (gender) => (
        <Tag color={gender === 'male' ? 'blue' : gender === 'female' ? 'pink' : 'default'}>
          {gender || 'Not specified'}
        </Tag>
      ),
    },
    {
      title: 'Contact',
      dataIndex: 'phone',
      key: 'contact',
      render: (phone, record) => (
        <div>
          <div>{phone || 'No phone'}</div>
          <div className="text-sm text-gray-500">{record.email || 'No email'}</div>
        </div>
      ),
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getStatsCards = () => [
    {
      title: 'Total Patients',
      value: stats.totalPatients,
      icon: <UserOutlined />,
      color: 'bg-blue-500',
      prefix: '',
      suffix: '',
    },
    {
      title: 'Total Visits',
      value: stats.totalVisits,
      icon: <CalendarOutlined />,
      color: 'bg-green-500',
      prefix: '',
      suffix: '',
    },
    {
      title: 'Active Medications',
      value: stats.totalMedications,
      icon: <MedicineBoxOutlined />,
      color: 'bg-orange-500',
      prefix: '',
      suffix: '',
    },
    {
      title: 'Known Allergies',
      value: stats.totalAllergies,
      icon: <HeartOutlined />,
      color: 'bg-red-500',
      prefix: '',
      suffix: '',
    },
  ];

  if (error) {
    return (
      <div className="p-6">
        <Alert
          message="Dashboard Error"
          description={error}
          type="error"
          showIcon
          action={
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Retry
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
        <div className="flex items-center justify-between">
          <div>
            <Title level={2} className="text-white mb-2">
              {getGreeting()}, {user?.first_name}! 👋
            </Title>
            <Text className="text-blue-100 text-lg">
              Welcome to your PAA Healthcare dashboard. Here's what's happening today.
            </Text>
          </div>
          <div className="text-right">
            <div className="text-blue-100 text-sm">Today</div>
            <div className="text-white text-lg font-semibold">
              {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Cards */}
      <Row gutter={[16, 16]}>
        {getStatsCards().map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <Text className="text-gray-500 text-sm">{stat.title}</Text>
                  <div className="text-2xl font-bold text-gray-800 mt-1">
                    {loading ? '-' : stat.value}
                  </div>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <span className="text-white text-xl">{stat.icon}</span>
                </div>
              </div>
              <div className="mt-3">
                <Progress 
                  percent={Math.min((stat.value / 100) * 100, 100)} 
                  showInfo={false} 
                  strokeColor={stat.color.replace('bg-', '').replace('-500', '')}
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Recent Patients */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <div className="flex items-center">
                <UserOutlined className="mr-2" />
                Recent Patients
              </div>
            }
            extra={
              <button 
                className="text-blue-600 hover:text-blue-700"
                onClick={() => window.location.href = '/patients'}
              >
                View All
              </button>
            }
          >
            <Table
              columns={patientColumns}
              dataSource={recentPatients}
              pagination={false}
              loading={loading}
              rowKey="id"
              size="middle"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div className="space-y-4">
            {/* Quick Actions */}
            <Card title="Quick Actions">
              <div className="space-y-3">
                <button className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors">
                  <UserOutlined className="mr-2 text-blue-600" />
                  Add New Patient
                </button>
                <button className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors">
                  <CalendarOutlined className="mr-2 text-green-600" />
                  Schedule Visit
                </button>
                <button className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors">
                  <MedicineBoxOutlined className="mr-2 text-orange-600" />
                  Manage Medications
                </button>
              </div>
            </Card>

            {/* System Status */}
            <Card title="System Status">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Database</span>
                  <Tag color="green">Online</Tag>
                </div>
                <div className="flex items-center justify-between">
                  <span>API Status</span>
                  <Tag color="green">Healthy</Tag>
                </div>
                <div className="flex items-center justify-between">
                  <span>Last Backup</span>
                  <span className="text-sm text-gray-500">2 hours ago</span>
                </div>
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;