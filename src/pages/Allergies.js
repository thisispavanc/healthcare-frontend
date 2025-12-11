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
  Alert
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  AlertOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { allergyAPI, patientAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

const Allergies = () => {
  const { user } = useAuth();
  const [allergies, setAllergies] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingAllergy, setEditingAllergy] = useState(null);
  const [viewingAllergy, setViewingAllergy] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedSeverity, setSelectedSeverity] = useState(null);
  const [form] = Form.useForm();

  // Statistics
  const [stats, setStats] = useState({
    totalAllergies: 0,
    severeAllergies: 0,
    activeAllergies: 0,
    patientsWithAllergies: 0
  });

  useEffect(() => {
    fetchAllergies();
    fetchPatients();
  }, []);

  const fetchAllergies = async () => {
    try {
      setLoading(true);
      const response = await allergyAPI.getAll();
      setAllergies(response.data);
      calculateStats(response.data);
    } catch (error) {
      message.error('Failed to fetch allergies');
      console.error('Error fetching allergies:', error);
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

  const calculateStats = (allergiesData) => {
    const uniquePatients = new Set(allergiesData.map(allergy => allergy.patient_id));
    
    setStats({
      totalAllergies: allergiesData.length,
      severeAllergies: allergiesData.filter(allergy => allergy.severity === 'severe').length,
      activeAllergies: allergiesData.filter(allergy => allergy.status === 'active').length,
      patientsWithAllergies: uniquePatients.size
    });
  };

  const handleCreate = () => {
    setEditingAllergy(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingAllergy(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setViewingAllergy(record);
    setViewModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await allergyAPI.delete(id);
      message.success('Allergy deleted successfully');
      fetchAllergies();
    } catch (error) {
      message.error('Failed to delete allergy');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingAllergy) {
        await allergyAPI.update(editingAllergy.id, values);
        message.success('Allergy updated successfully');
      } else {
        await allergyAPI.create(values);
        message.success('Allergy created successfully');
      }
      setModalVisible(false);
      form.resetFields();
      fetchAllergies();
    } catch (error) {
      message.error(`Failed to ${editingAllergy ? 'update' : 'create'} allergy`);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      mild: 'green',
      moderate: 'orange',
      severe: 'red'
    };
    return colors[severity] || 'default';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'red',
      inactive: 'gray',
      resolved: 'green'
    };
    return colors[status] || 'default';
  };

  const getAllergenTypeColor = (type) => {
    const colors = {
      food: 'blue',
      medication: 'purple',
      environmental: 'cyan',
      other: 'default'
    };
    return colors[type] || 'default';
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
      title: 'Allergen',
      dataIndex: 'allergen',
      key: 'allergen',
      render: (text, record) => (
        <div>
          <div className="font-medium">{text}</div>
          <Tag color={getAllergenTypeColor(record.allergen_type)} size="small">
            {record.allergen_type?.toUpperCase()}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity) => (
        <Tag 
          color={getSeverityColor(severity)} 
          icon={severity === 'severe' ? <ExclamationCircleOutlined /> : null}
        >
          {severity?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Reaction',
      dataIndex: 'reaction',
      key: 'reaction',
      ellipsis: true,
      width: 200,
    },
    {
      title: 'Onset Date',
      dataIndex: 'onset_date',
      key: 'onset_date',
      render: (date) => date ? new Date(date).toLocaleDateString() : '-',
      sorter: (a, b) => new Date(a.onset_date) - new Date(b.onset_date),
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
                title="Are you sure you want to delete this allergy record?"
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

  const filteredAllergies = allergies.filter(allergy => {
    const matchesSearch = !searchTerm || 
      allergy.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      allergy.allergen?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      allergy.reaction?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPatient = !selectedPatient || allergy.patient_id === selectedPatient;
    const matchesSeverity = !selectedSeverity || allergy.severity === selectedSeverity;

    return matchesSearch && matchesPatient && matchesSeverity;
  });

  const severeAllergies = filteredAllergies.filter(allergy => 
    allergy.severity === 'severe' && allergy.status === 'active'
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Allergies Management</h1>
        
        {/* Alert for severe allergies */}
        {severeAllergies.length > 0 && (
          <Alert
            message={`⚠️ ${severeAllergies.length} patient(s) have severe active allergies requiring immediate attention`}
            type="error"
            showIcon
            className="mb-4"
          />
        )}
        
        {/* Statistics Cards */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Allergies"
                value={stats.totalAllergies}
                prefix={<AlertOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Severe Allergies"
                value={stats.severeAllergies}
                valueStyle={{ color: '#ff4d4f' }}
                prefix={<ExclamationCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Allergies"
                value={stats.activeAllergies}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Patients w/ Allergies"
                value={stats.patientsWithAllergies}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters and Actions */}
        <Card className="mb-4">
          <Row gutter={16} align="middle">
            <Col span={8}>
              <Search
                placeholder="Search allergies..."
                allowClear
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={5}>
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
            <Col span={5}>
              <Select
                placeholder="Filter by Severity"
                allowClear
                style={{ width: '100%' }}
                value={selectedSeverity}
                onChange={setSelectedSeverity}
              >
                <Option value="mild">Mild</Option>
                <Option value="moderate">Moderate</Option>
                <Option value="severe">Severe</Option>
              </Select>
            </Col>
            <Col span={6} className="text-right">
              {user?.role !== 'read_only' && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleCreate}
                >
                  New Allergy
                </Button>
              )}
            </Col>
          </Row>
        </Card>
      </div>

      {/* Allergies Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredAllergies}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} allergies`,
          }}
          scroll={{ x: 1200 }}
          rowClassName={(record) => 
            record.severity === 'severe' && record.status === 'active' 
              ? 'bg-red-50 border-red-200' 
              : ''
          }
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={`${editingAllergy ? 'Edit' : 'Add New'} Allergy`}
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
                name="allergen"
                label="Allergen"
                rules={[{ required: true, message: 'Please enter allergen name' }]}
              >
                <Input placeholder="Enter allergen name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="allergen_type"
                label="Allergen Type"
                rules={[{ required: true, message: 'Please select allergen type' }]}
              >
                <Select placeholder="Select Type">
                  <Option value="food">Food</Option>
                  <Option value="medication">Medication</Option>
                  <Option value="environmental">Environmental</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="severity"
                label="Severity"
                rules={[{ required: true, message: 'Please select severity' }]}
              >
                <Select placeholder="Select Severity">
                  <Option value="mild">Mild</Option>
                  <Option value="moderate">Moderate</Option>
                  <Option value="severe">Severe</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select Status">
                  <Option value="active">Active</Option>
                  <Option value="inactive">Inactive</Option>
                  <Option value="resolved">Resolved</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="reaction"
            label="Reaction Description"
            rules={[{ required: true, message: 'Please describe the reaction' }]}
          >
            <TextArea rows={2} placeholder="Describe the allergic reaction..." />
          </Form.Item>

          <Form.Item
            name="onset_date"
            label="Onset Date (Optional)"
          >
            <Input type="date" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Additional Notes"
          >
            <TextArea rows={3} placeholder="Enter additional notes or treatment information..." />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingAllergy ? 'Update' : 'Create'} Allergy Record
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="Allergy Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={null}
        width={600}
      >
        {viewingAllergy && (
          <div className="space-y-4">
            {viewingAllergy.severity === 'severe' && viewingAllergy.status === 'active' && (
              <Alert
                message="⚠️ SEVERE ALLERGY - Exercise extreme caution!"
                type="error"
                showIcon
              />
            )}

            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Patient:</label>
                  <p className="mt-1">{viewingAllergy.patient_name}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Allergen:</label>
                  <p className="mt-1">{viewingAllergy.allergen}</p>
                </div>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={8}>
                <div>
                  <label className="font-medium text-gray-700">Type:</label>
                  <p className="mt-1">
                    <Tag color={getAllergenTypeColor(viewingAllergy.allergen_type)}>
                      {viewingAllergy.allergen_type?.toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
              <Col span={8}>
                <div>
                  <label className="font-medium text-gray-700">Severity:</label>
                  <p className="mt-1">
                    <Tag 
                      color={getSeverityColor(viewingAllergy.severity)}
                      icon={viewingAllergy.severity === 'severe' ? <ExclamationCircleOutlined /> : null}
                    >
                      {viewingAllergy.severity?.toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
              <Col span={8}>
                <div>
                  <label className="font-medium text-gray-700">Status:</label>
                  <p className="mt-1">
                    <Tag color={getStatusColor(viewingAllergy.status)}>
                      {viewingAllergy.status?.toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
            </Row>

            <div>
              <label className="font-medium text-gray-700">Reaction:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingAllergy.reaction}</p>
            </div>

            {viewingAllergy.onset_date && (
              <div>
                <label className="font-medium text-gray-700">Onset Date:</label>
                <p className="mt-1">{new Date(viewingAllergy.onset_date).toLocaleDateString()}</p>
              </div>
            )}

            <div>
              <label className="font-medium text-gray-700">Notes:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingAllergy.notes || 'No additional notes'}</p>
            </div>

            <div className="text-sm text-gray-500 border-t pt-3">
              <p>Created: {new Date(viewingAllergy.created_at).toLocaleString()}</p>
              {viewingAllergy.updated_at && (
                <p>Updated: {new Date(viewingAllergy.updated_at).toLocaleString()}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Allergies;