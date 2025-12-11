import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Input, 
  DatePicker, 
  Modal, 
  Form, 
  Select, 
  message, 
  Popconfirm, 
  Tag,
  Row,
  Col,
  Statistic
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { visitAPI, patientAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

const Visits = () => {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [viewingVisit, setViewingVisit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [form] = Form.useForm();

  // Statistics
  const [stats, setStats] = useState({
    totalVisits: 0,
    todayVisits: 0,
    upcomingVisits: 0,
    completedVisits: 0
  });

  useEffect(() => {
    fetchVisits();
    fetchPatients();
  }, []);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const response = await visitAPI.getAll();
      setVisits(response.data);
      calculateStats(response.data);
    } catch (error) {
      message.error('Failed to fetch visits');
      console.error('Error fetching visits:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await patientAPI.getAll();
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const calculateStats = (visitsData) => {
    const today = new Date().toDateString();
    const now = new Date();
    
    setStats({
      totalVisits: visitsData.length,
      todayVisits: visitsData.filter(visit => 
        new Date(visit.visit_date).toDateString() === today
      ).length,
      upcomingVisits: visitsData.filter(visit => 
        new Date(visit.visit_date) > now
      ).length,
      completedVisits: visitsData.filter(visit => 
        visit.status === 'completed'
      ).length
    });
  };

  const handleCreate = () => {
    setEditingVisit(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingVisit(record);
    form.setFieldsValue({
      ...record,
      visit_date: record.visit_date ? new Date(record.visit_date) : null
    });
    setModalVisible(true);
  };

  const handleView = (record) => {
    setViewingVisit(record);
    setViewModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await visitAPI.delete(id);
      message.success('Visit deleted successfully');
      fetchVisits();
    } catch (error) {
      message.error('Failed to delete visit');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingVisit) {
        await visitAPI.update(editingVisit.id, values);
        message.success('Visit updated successfully');
      } else {
        await visitAPI.create(values);
        message.success('Visit created successfully');
      }
      setModalVisible(false);
      form.resetFields();
      fetchVisits();
    } catch (error) {
      message.error(`Failed to ${editingVisit ? 'update' : 'create'} visit`);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'blue',
      in_progress: 'orange',
      completed: 'green',
      cancelled: 'red',
      no_show: 'gray'
    };
    return colors[status] || 'default';
  };

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'patient_name',
      key: 'patient_name',
      render: (text, record) => (
        <div>
          <div className="font-medium">{text}</div>
          <div className="text-sm text-gray-500">ID: {record.patient_id}</div>
        </div>
      ),
    },
    {
      title: 'Visit Date',
      dataIndex: 'visit_date',
      key: 'visit_date',
      render: (date) => new Date(date).toLocaleString(),
      sorter: (a, b) => new Date(a.visit_date) - new Date(b.visit_date),
    },
    {
      title: 'Type',
      dataIndex: 'visit_type',
      key: 'visit_type',
      render: (type) => (
        <Tag color="blue">{type?.replace('_', ' ').toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status?.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Chief Complaint',
      dataIndex: 'chief_complaint',
      key: 'chief_complaint',
      ellipsis: true,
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
          {user?.role !== 'read_only' && (
            <>
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
                title="Edit"
              />
              <Popconfirm
                title="Are you sure you want to delete this visit?"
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
            </>
          )}
        </Space>
      ),
    },
  ];

  const filteredVisits = visits.filter(visit => {
    const matchesSearch = !searchTerm || 
      visit.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.chief_complaint?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.visit_type?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPatient = !selectedPatient || visit.patient_id === selectedPatient;
    
    const matchesDateRange = !dateRange || (
      new Date(visit.visit_date) >= dateRange[0] && 
      new Date(visit.visit_date) <= dateRange[1]
    );

    return matchesSearch && matchesPatient && matchesDateRange;
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Visits Management</h1>
        
        {/* Statistics Cards */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Visits"
                value={stats.totalVisits}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Today's Visits"
                value={stats.todayVisits}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Upcoming"
                value={stats.upcomingVisits}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Completed"
                value={stats.completedVisits}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters and Actions */}
        <Card className="mb-4">
          <Row gutter={16} align="middle">
            <Col span={8}>
              <Search
                placeholder="Search visits..."
                allowClear
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={6}>
              <Select
                placeholder="Select Patient"
                allowClear
                style={{ width: '100%' }}
                value={selectedPatient}
                onChange={setSelectedPatient}
              >
                {patients.map(patient => (
                  <Option key={patient.id} value={patient.id}>
                    {patient.first_name} {patient.last_name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={6}>
              <RangePicker
                style={{ width: '100%' }}
                value={dateRange}
                onChange={setDateRange}
              />
            </Col>
            <Col span={4} className="text-right">
              {user?.role !== 'read_only' && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleCreate}
                >
                  New Visit
                </Button>
              )}
            </Col>
          </Row>
        </Card>
      </div>

      {/* Visits Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredVisits}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} visits`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={`${editingVisit ? 'Edit' : 'Add New'} Visit`}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={800}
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
                name="patient_id"
                label="Patient"
                rules={[{ required: true, message: 'Please select a patient' }]}
              >
                <Select placeholder="Select Patient">
                  {patients.map(patient => (
                    <Option key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name} - DOB: {new Date(patient.date_of_birth).toLocaleDateString()}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="visit_date"
                label="Visit Date"
                rules={[{ required: true, message: 'Please select visit date' }]}
              >
                <DatePicker 
                  showTime 
                  style={{ width: '100%' }} 
                  format="YYYY-MM-DD HH:mm"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="visit_type"
                label="Visit Type"
                rules={[{ required: true, message: 'Please select visit type' }]}
              >
                <Select placeholder="Select Visit Type">
                  <Option value="routine_checkup">Routine Checkup</Option>
                  <Option value="follow_up">Follow Up</Option>
                  <Option value="urgent_care">Urgent Care</Option>
                  <Option value="consultation">Consultation</Option>
                  <Option value="procedure">Procedure</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select Status">
                  <Option value="scheduled">Scheduled</Option>
                  <Option value="in_progress">In Progress</Option>
                  <Option value="completed">Completed</Option>
                  <Option value="cancelled">Cancelled</Option>
                  <Option value="no_show">No Show</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="chief_complaint"
            label="Chief Complaint"
            rules={[{ required: true, message: 'Please enter chief complaint' }]}
          >
            <TextArea rows={2} placeholder="Enter chief complaint..." />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Visit Notes"
          >
            <TextArea rows={4} placeholder="Enter visit notes..." />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingVisit ? 'Update' : 'Create'} Visit
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="Visit Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={null}
        width={600}
      >
        {viewingVisit && (
          <div className="space-y-4">
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Patient:</label>
                  <p className="mt-1">{viewingVisit.patient_name}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Visit Date:</label>
                  <p className="mt-1">{new Date(viewingVisit.visit_date).toLocaleString()}</p>
                </div>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Visit Type:</label>
                  <p className="mt-1">
                    <Tag color="blue">{viewingVisit.visit_type?.replace('_', ' ').toUpperCase()}</Tag>
                  </p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Status:</label>
                  <p className="mt-1">
                    <Tag color={getStatusColor(viewingVisit.status)}>
                      {viewingVisit.status?.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
            </Row>

            <div>
              <label className="font-medium text-gray-700">Chief Complaint:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingVisit.chief_complaint || 'Not provided'}</p>
            </div>

            <div>
              <label className="font-medium text-gray-700">Visit Notes:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingVisit.notes || 'No notes available'}</p>
            </div>

            <div className="text-sm text-gray-500 border-t pt-3">
              <p>Created: {new Date(viewingVisit.created_at).toLocaleString()}</p>
              {viewingVisit.updated_at && (
                <p>Updated: {new Date(viewingVisit.updated_at).toLocaleString()}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Visits;