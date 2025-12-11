import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Avatar,
  Modal,
  Form,
  DatePicker,
  Select,
  message,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  UserOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PhoneOutlined,
  MailOutlined,
} from '@ant-design/icons';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchPatients();
  }, [pagination.current, pagination.pageSize, searchText]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.PATIENTS, {
        params: {
          page: pagination.current,
          limit: pagination.pageSize,
          search: searchText || undefined,
        },
      });

      setPatients(response.data.data || []);
      setPagination({
        ...pagination,
        total: response.data.pagination?.total || 0,
      });
    } catch (error) {
      console.error('Fetch patients error:', error);
      message.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    setPagination({ ...pagination, current: 1 });
  };

  const handleTableChange = (paginationConfig) => {
    setPagination({
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
      total: pagination.total,
    });
  };

  const showModal = (patient = null) => {
    setEditingPatient(patient);
    setModalVisible(true);
    
    if (patient) {
      form.setFieldsValue({
        ...patient,
        dob: patient.dob ? dayjs(patient.dob) : null,
      });
    } else {
      form.resetFields();
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    setEditingPatient(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    try {
      const formData = {
        ...values,
        dob: values.dob ? values.dob.format('YYYY-MM-DD') : null,
      };

      if (editingPatient) {
        await api.put(`${API_ENDPOINTS.PATIENTS}/${editingPatient.id}`, formData);
        message.success('Patient updated successfully');
      } else {
        await api.post(API_ENDPOINTS.PATIENTS, formData);
        message.success('Patient created successfully');
      }

      setModalVisible(false);
      setEditingPatient(null);
      form.resetFields();
      fetchPatients();
    } catch (error) {
      console.error('Submit error:', error);
      message.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${API_ENDPOINTS.PATIENTS}/${id}`);
      message.success('Patient deleted successfully');
      fetchPatients();
    } catch (error) {
      console.error('Delete error:', error);
      message.error('Failed to delete patient');
    }
  };

  const canWrite = user?.role !== 'read-only';
  const canDelete = user?.role === 'admin';

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className="flex items-center">
          <Avatar 
            icon={<UserOutlined />} 
            className="mr-3"
            style={{ backgroundColor: record.gender === 'male' ? '#1890ff' : '#ff85c0' }}
          />
          <div>
            <div className="font-medium text-gray-800">
              {record.first_name} {record.middle_name ? record.middle_name + ' ' : ''}{record.last_name}
            </div>
            <div className="text-sm text-gray-500">MRN: {record.mrn}</div>
          </div>
        </div>
      ),
      sorter: (a, b) => a.first_name.localeCompare(b.first_name),
    },
    {
      title: 'Age/DOB',
      dataIndex: 'dob',
      key: 'age',
      render: (dob) => {
        if (!dob) return 'N/A';
        const age = new Date().getFullYear() - new Date(dob).getFullYear();
        return (
          <div>
            <div className="font-medium">{age} years</div>
            <div className="text-sm text-gray-500">{dayjs(dob).format('MMM DD, YYYY')}</div>
          </div>
        );
      },
    },
    {
      title: 'Gender',
      dataIndex: 'gender',
      key: 'gender',
      render: (gender) => (
        <Tag color={gender === 'male' ? 'blue' : gender === 'female' ? 'pink' : 'default'}>
          {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : 'Not specified'}
        </Tag>
      ),
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (_, record) => (
        <div className="space-y-1">
          {record.phone && (
            <div className="flex items-center text-sm">
              <PhoneOutlined className="mr-1 text-gray-400" />
              {record.phone}
            </div>
          )}
          {record.email && (
            <div className="flex items-center text-sm">
              <MailOutlined className="mr-1 text-gray-400" />
              {record.email}
            </div>
          )}
          {!record.phone && !record.email && (
            <span className="text-gray-400">No contact info</span>
          )}
        </div>
      ),
    },
    {
      title: 'Nationality',
      dataIndex: 'nationality',
      key: 'nationality',
      render: (nationality) => nationality || 'Not specified',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => window.location.href = `/patients/${record.id}`}
            />
          </Tooltip>
          {canWrite && (
            <Tooltip title="Edit">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => showModal(record)}
              />
            </Tooltip>
          )}
          {canDelete && (
            <Tooltip title="Delete">
              <Popconfirm
                title="Are you sure you want to delete this patient?"
                onConfirm={() => handleDelete(record.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button type="text" icon={<DeleteOutlined />} danger />
              </Popconfirm>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 m-0">Patient Management</h1>
            <p className="text-gray-600 mt-1">Manage patient records and information</p>
          </div>
          {canWrite && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => showModal()}
              size="large"
            >
              Add Patient
            </Button>
          )}
        </div>

        <div className="mb-4">
          <Search
            placeholder="Search patients by name, MRN, or email"
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={handleSearch}
            style={{ maxWidth: 400 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={patients}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} of ${total} patients`,
          }}
          onChange={handleTableChange}
          rowKey="id"
          className="shadow-sm"
        />
      </Card>

      <Modal
        title={editingPatient ? 'Edit Patient' : 'Add New Patient'}
        visible={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label="Medical Record Number (MRN)"
              name="mrn"
              rules={[{ required: true, message: 'MRN is required' }]}
            >
              <Input placeholder="e.g., MRN-2023-001" />
            </Form.Item>

            <Form.Item
              label="National ID"
              name="national_id"
            >
              <Input placeholder="National ID number" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Form.Item
              label="First Name"
              name="first_name"
              rules={[{ required: true, message: 'First name is required' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Middle Name"
              name="middle_name"
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Last Name"
              name="last_name"
              rules={[{ required: true, message: 'Last name is required' }]}
            >
              <Input />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label="Date of Birth"
              name="dob"
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="Gender"
              name="gender"
            >
              <Select placeholder="Select gender">
                <Option value="male">Male</Option>
                <Option value="female">Female</Option>
                <Option value="other">Other</Option>
                <Option value="unknown">Unknown</Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label="Phone"
              name="phone"
            >
              <Input placeholder="+1234567890" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
            >
              <Input type="email" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label="Preferred Language"
              name="preferred_language"
            >
              <Input placeholder="e.g., English, Spanish" />
            </Form.Item>

            <Form.Item
              label="Nationality"
              name="nationality"
            >
              <Input />
            </Form.Item>
          </div>

          <Form.Item
            label="Birth Place"
            name="birth_place"
          >
            <Input />
          </Form.Item>

          <div className="flex justify-end space-x-4 pt-4">
            <Button onClick={handleCancel}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              {editingPatient ? 'Update Patient' : 'Create Patient'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Patients;