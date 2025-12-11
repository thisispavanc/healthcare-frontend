import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Input, 
  Modal, 
  Form, 
  Select, 
  message, 
  Popconfirm, 
  Tag,
  Row,
  Col,
  Statistic,
  Switch,
  Alert
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  UserOutlined,
  TeamOutlined,
  LockOutlined,
  UnlockOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { Password } = Input;

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [form] = Form.useForm();

  // Statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    adminUsers: 0,
    clinicianUsers: 0
  });

  // Check if current user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="p-6">
        <Alert
          message="Access Denied"
          description="You don't have permission to access user management."
          type="error"
          showIcon
        />
      </div>
    );
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAll();
      setUsers(response.data);
      calculateStats(response.data);
    } catch (error) {
      message.error('Failed to fetch users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (usersData) => {
    setStats({
      totalUsers: usersData.length,
      activeUsers: usersData.filter(u => u.is_active).length,
      adminUsers: usersData.filter(u => u.role === 'admin').length,
      clinicianUsers: usersData.filter(u => u.role === 'clinician').length
    });
  };

  const handleCreate = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingUser(record);
    const userData = { ...record };
    delete userData.password; // Don't populate password field
    form.setFieldsValue(userData);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setViewingUser(record);
    setViewModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await userAPI.delete(id);
      message.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      message.error('Failed to delete user');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await userAPI.update(id, { is_active: !currentStatus });
      message.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchUsers();
    } catch (error) {
      message.error('Failed to update user status');
    }
  };

  const handleSubmit = async (values) => {
    try {
      // Don't send password if it's empty during edit
      if (editingUser && !values.password) {
        delete values.password;
      }

      if (editingUser) {
        await userAPI.update(editingUser.id, values);
        message.success('User updated successfully');
      } else {
        await userAPI.create(values);
        message.success('User created successfully');
      }
      setModalVisible(false);
      form.resetFields();
      fetchUsers();
    } catch (error) {
      message.error(`Failed to ${editingUser ? 'update' : 'create'} user`);
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'red',
      clinician: 'blue',
      read_only: 'green'
    };
    return colors[role] || 'default';
  };

  const columns = [
    {
      title: 'User Info',
      key: 'userInfo',
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.first_name} {record.last_name}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
          <div className="text-xs text-gray-400">ID: {record.id}</div>
        </div>
      ),
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>
          {role?.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (isActive, record) => (
        <Space>
          <Tag color={isActive ? 'green' : 'red'}>
            {isActive ? 'ACTIVE' : 'INACTIVE'}
          </Tag>
          <Switch
            size="small"
            checked={isActive}
            onChange={() => handleToggleStatus(record.id, isActive)}
            title={`${isActive ? 'Deactivate' : 'Activate'} user`}
          />
        </Space>
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'last_login',
      key: 'last_login',
      render: (date) => date ? new Date(date).toLocaleString() : 'Never',
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleDateString(),
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            title="View Details"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Edit"
          />
          <Popconfirm
            title="Are you sure you want to delete this user?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              title="Delete"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filteredUsers = users.filter(u => {
    const matchesSearch = !searchTerm || 
      u.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !selectedRole || u.role === selectedRole;
    const matchesStatus = selectedStatus === null || 
      (selectedStatus === 'active' && u.is_active) ||
      (selectedStatus === 'inactive' && !u.is_active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">User Management</h1>
        
        {/* Statistics Cards */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Users"
                value={stats.totalUsers}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Users"
                value={stats.activeUsers}
                valueStyle={{ color: '#52c41a' }}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Administrators"
                value={stats.adminUsers}
                valueStyle={{ color: '#ff4d4f' }}
                prefix={<LockOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Clinicians"
                value={stats.clinicianUsers}
                valueStyle={{ color: '#1890ff' }}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters and Actions */}
        <Card className="mb-4">
          <Row gutter={16} align="middle">
            <Col span={8}>
              <Search
                placeholder="Search users..."
                allowClear
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={5}>
              <Select
                placeholder="Filter by Role"
                allowClear
                style={{ width: '100%' }}
                value={selectedRole}
                onChange={setSelectedRole}
              >
                <Option value="admin">Administrator</Option>
                <Option value="clinician">Clinician</Option>
                <Option value="read_only">Read Only</Option>
              </Select>
            </Col>
            <Col span={5}>
              <Select
                placeholder="Filter by Status"
                allowClear
                style={{ width: '100%' }}
                value={selectedStatus}
                onChange={setSelectedStatus}
              >
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
              </Select>
            </Col>
            <Col span={6} className="text-right">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                New User
              </Button>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} users`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={`${editingUser ? 'Edit' : 'Create New'} User`}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-4"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="first_name"
                label="First Name"
                rules={[{ required: true, message: 'Please enter first name' }]}
              >
                <Input placeholder="Enter first name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="last_name"
                label="Last Name"
                rules={[{ required: true, message: 'Please enter last name' }]}
              >
                <Input placeholder="Enter last name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="username"
                label="Username"
                rules={[{ required: true, message: 'Please enter username' }]}
              >
                <Input placeholder="Enter username" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Please enter email' },
                  { type: 'email', message: 'Please enter valid email' }
                ]}
              >
                <Input placeholder="Enter email address" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="role"
                label="Role"
                rules={[{ required: true, message: 'Please select role' }]}
              >
                <Select placeholder="Select Role">
                  <Option value="admin">Administrator</Option>
                  <Option value="clinician">Clinician</Option>
                  <Option value="read_only">Read Only</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="is_active"
                label="Status"
                valuePropName="checked"
                initialValue={true}
              >
                <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="password"
            label={editingUser ? "New Password (leave blank to keep current)" : "Password"}
            rules={editingUser ? [] : [{ required: true, message: 'Please enter password' }]}
          >
            <Password placeholder="Enter password" />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Update' : 'Create'} User
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="User Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={null}
        width={500}
      >
        {viewingUser && (
          <div className="space-y-4">
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Name:</label>
                  <p className="mt-1">{viewingUser.first_name} {viewingUser.last_name}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Username:</label>
                  <p className="mt-1">{viewingUser.username}</p>
                </div>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Email:</label>
                  <p className="mt-1">{viewingUser.email}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Role:</label>
                  <p className="mt-1">
                    <Tag color={getRoleColor(viewingUser.role)}>
                      {viewingUser.role?.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Status:</label>
                  <p className="mt-1">
                    <Tag color={viewingUser.is_active ? 'green' : 'red'}>
                      {viewingUser.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </Tag>
                  </p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Last Login:</label>
                  <p className="mt-1">
                    {viewingUser.last_login ? new Date(viewingUser.last_login).toLocaleString() : 'Never'}
                  </p>
                </div>
              </Col>
            </Row>

            <div className="text-sm text-gray-500 border-t pt-3">
              <p>Created: {new Date(viewingUser.created_at).toLocaleString()}</p>
              {viewingUser.updated_at && (
                <p>Updated: {new Date(viewingUser.updated_at).toLocaleString()}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserManagement;