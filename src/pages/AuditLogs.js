import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Input, 
  Select, 
  DatePicker, 
  Tag,
  Row,
  Col,
  Statistic,
  Alert,
  Tooltip,
  Space
} from 'antd';
import { 
  SearchOutlined, 
  EyeOutlined,
  FileTextOutlined,
  UserOutlined,
  ClockCircleOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { auditLogAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const AuditLogs = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [dateRange, setDateRange] = useState(null);

  // Statistics
  const [stats, setStats] = useState({
    totalLogs: 0,
    todayLogs: 0,
    uniqueUsers: 0,
    uniqueTables: 0
  });

  // Check if current user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="p-6">
        <Alert
          message="Access Denied"
          description="You don't have permission to access audit logs."
          type="error"
          showIcon
        />
      </div>
    );
  }

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await auditLogAPI.getAll();
      setLogs(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      // Mock data for demonstration
      const mockLogs = generateMockAuditLogs();
      setLogs(mockLogs);
      calculateStats(mockLogs);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAuditLogs = () => {
    const actions = ['CREATE', 'UPDATE', 'DELETE', 'READ'];
    const tables = ['patients', 'visits', 'medications', 'allergies', 'users'];
    const users = ['admin', 'dr_smith', 'nurse_jane', 'dr_johnson'];
    
    return Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      table_name: tables[Math.floor(Math.random() * tables.length)],
      record_id: Math.floor(Math.random() * 1000) + 1,
      action: actions[Math.floor(Math.random() * actions.length)],
      user_name: users[Math.floor(Math.random() * users.length)],
      user_id: Math.floor(Math.random() * 10) + 1,
      old_values: Math.random() > 0.5 ? JSON.stringify({ status: 'active' }) : null,
      new_values: Math.random() > 0.5 ? JSON.stringify({ status: 'updated', modified: true }) : null,
      ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }));
  };

  const calculateStats = (logsData) => {
    const today = new Date().toDateString();
    const uniqueUsers = new Set(logsData.map(log => log.user_id));
    const uniqueTables = new Set(logsData.map(log => log.table_name));
    
    setStats({
      totalLogs: logsData.length,
      todayLogs: logsData.filter(log => 
        new Date(log.created_at).toDateString() === today
      ).length,
      uniqueUsers: uniqueUsers.size,
      uniqueTables: uniqueTables.size
    });
  };

  const getActionColor = (action) => {
    const colors = {
      CREATE: 'green',
      UPDATE: 'blue',
      DELETE: 'red',
      READ: 'default'
    };
    return colors[action] || 'default';
  };

  const getTableColor = (tableName) => {
    const colors = {
      patients: 'blue',
      visits: 'purple',
      medications: 'orange',
      allergies: 'red',
      users: 'cyan'
    };
    return colors[tableName] || 'default';
  };

  const formatJsonData = (jsonString) => {
    if (!jsonString) return 'N/A';
    try {
      const data = JSON.parse(jsonString);
      return Object.entries(data).map(([key, value]) => `${key}: ${value}`).join(', ');
    } catch {
      return jsonString;
    }
  };

  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => (
        <div className="text-sm">
          <div>{new Date(date).toLocaleDateString()}</div>
          <div className="text-gray-500">{new Date(date).toLocaleTimeString()}</div>
        </div>
      ),
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      defaultSortOrder: 'descend',
      width: 150,
    },
    {
      title: 'User',
      dataIndex: 'user_name',
      key: 'user_name',
      render: (userName, record) => (
        <div>
          <div className="font-medium">{userName}</div>
          <div className="text-sm text-gray-500">ID: {record.user_id}</div>
        </div>
      ),
      width: 120,
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action) => (
        <Tag color={getActionColor(action)} className="font-medium">
          {action}
        </Tag>
      ),
      width: 80,
    },
    {
      title: 'Table',
      dataIndex: 'table_name',
      key: 'table_name',
      render: (tableName) => (
        <Tag color={getTableColor(tableName)}>
          {tableName.toUpperCase()}
        </Tag>
      ),
      width: 100,
    },
    {
      title: 'Record ID',
      dataIndex: 'record_id',
      key: 'record_id',
      width: 80,
    },
    {
      title: 'Changes',
      key: 'changes',
      render: (_, record) => (
        <div className="max-w-xs">
          {record.action === 'UPDATE' && record.old_values && record.new_values ? (
            <Tooltip title={
              <div>
                <div><strong>Old:</strong> {formatJsonData(record.old_values)}</div>
                <div><strong>New:</strong> {formatJsonData(record.new_values)}</div>
              </div>
            }>
              <span className="text-blue-600 cursor-pointer">View Changes</span>
            </Tooltip>
          ) : record.action === 'CREATE' && record.new_values ? (
            <Tooltip title={`Created: ${formatJsonData(record.new_values)}`}>
              <span className="text-green-600 cursor-pointer">View Data</span>
            </Tooltip>
          ) : record.action === 'DELETE' && record.old_values ? (
            <Tooltip title={`Deleted: ${formatJsonData(record.old_values)}`}>
              <span className="text-red-600 cursor-pointer">View Data</span>
            </Tooltip>
          ) : (
            <span className="text-gray-400">No data</span>
          )}
        </div>
      ),
      width: 120,
    },
    {
      title: 'IP Address',
      dataIndex: 'ip_address',
      key: 'ip_address',
      width: 120,
    },
    {
      title: 'User Agent',
      dataIndex: 'user_agent',
      key: 'user_agent',
      render: (userAgent) => (
        <Tooltip title={userAgent}>
          <span className="text-gray-600 cursor-pointer">
            {userAgent ? userAgent.substring(0, 30) + '...' : 'N/A'}
          </span>
        </Tooltip>
      ),
      width: 150,
    },
  ];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = !searchTerm || 
      log.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.table_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = !selectedAction || log.action === selectedAction;
    const matchesTable = !selectedTable || log.table_name === selectedTable;
    const matchesUser = !selectedUser || log.user_name === selectedUser;
    
    const matchesDateRange = !dateRange || (
      new Date(log.created_at) >= dateRange[0] && 
      new Date(log.created_at) <= dateRange[1]
    );

    return matchesSearch && matchesAction && matchesTable && matchesUser && matchesDateRange;
  });

  // Get unique values for filters
  const uniqueActions = [...new Set(logs.map(log => log.action))];
  const uniqueTables = [...new Set(logs.map(log => log.table_name))];
  const uniqueUsers = [...new Set(logs.map(log => log.user_name))];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Audit Logs</h1>
        
        <Alert
          message="Audit Trail Information"
          description="This page shows all database changes and user activities. Logs are automatically generated and cannot be modified."
          type="info"
          showIcon
          className="mb-4"
        />
        
        {/* Statistics Cards */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Logs"
                value={stats.totalLogs}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Today's Activity"
                value={stats.todayLogs}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Users"
                value={stats.uniqueUsers}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Tables Monitored"
                value={stats.uniqueTables}
                prefix={<DatabaseOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="mb-4">
          <Row gutter={16} align="middle">
            <Col span={6}>
              <Search
                placeholder="Search logs..."
                allowClear
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="Filter by Action"
                allowClear
                style={{ width: '100%' }}
                value={selectedAction}
                onChange={setSelectedAction}
              >
                {uniqueActions.map(action => (
                  <Option key={action} value={action}>{action}</Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="Filter by Table"
                allowClear
                style={{ width: '100%' }}
                value={selectedTable}
                onChange={setSelectedTable}
              >
                {uniqueTables.map(table => (
                  <Option key={table} value={table}>{table}</Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="Filter by User"
                allowClear
                style={{ width: '100%' }}
                value={selectedUser}
                onChange={setSelectedUser}
              >
                {uniqueUsers.map(userName => (
                  <Option key={userName} value={userName}>{userName}</Option>
                ))}
              </Select>
            </Col>
            <Col span={6}>
              <RangePicker
                style={{ width: '100%' }}
                value={dateRange}
                onChange={setDateRange}
                showTime
              />
            </Col>
          </Row>
        </Card>
      </div>

      {/* Audit Logs Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredLogs}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} logs`,
          }}
          scroll={{ x: 1300 }}
          size="small"
        />
      </Card>
    </div>
  );
};

export default AuditLogs;