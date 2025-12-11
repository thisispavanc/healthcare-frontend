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
  InputNumber,
  DatePicker
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  MedicineBoxOutlined,
  UserOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { medicationAPI, patientAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

const Medications = () => {
  const { user } = useAuth();
  const [medications, setMedications] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingMedication, setEditingMedication] = useState(null);
  const [viewingMedication, setViewingMedication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [form] = Form.useForm();

  // Statistics
  const [stats, setStats] = useState({
    totalMedications: 0,
    activeMedications: 0,
    expiringSoon: 0,
    patientsOnMeds: 0
  });

  useEffect(() => {
    fetchMedications();
    fetchPatients();
  }, []);

  const fetchMedications = async () => {
    try {
      setLoading(true);
      const response = await medicationAPI.getAll();
      setMedications(response.data);
      calculateStats(response.data);
    } catch (error) {
      message.error('Failed to fetch medications');
      console.error('Error fetching medications:', error);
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

  const calculateStats = (medicationsData) => {
    const uniquePatients = new Set(medicationsData.map(med => med.patient_id));
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    setStats({
      totalMedications: medicationsData.length,
      activeMedications: medicationsData.filter(med => med.status === 'active').length,
      expiringSoon: medicationsData.filter(med => 
        med.end_date && new Date(med.end_date) <= thirtyDaysFromNow && med.status === 'active'
      ).length,
      patientsOnMeds: uniquePatients.size
    });
  };

  const handleCreate = () => {
    setEditingMedication(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingMedication(record);
    form.setFieldsValue({
      ...record,
      start_date: record.start_date ? new Date(record.start_date) : null,
      end_date: record.end_date ? new Date(record.end_date) : null
    });
    setModalVisible(true);
  };

  const handleView = (record) => {
    setViewingMedication(record);
    setViewModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await medicationAPI.delete(id);
      message.success('Medication deleted successfully');
      fetchMedications();
    } catch (error) {
      message.error('Failed to delete medication');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingMedication) {
        await medicationAPI.update(editingMedication.id, values);
        message.success('Medication updated successfully');
      } else {
        await medicationAPI.create(values);
        message.success('Medication created successfully');
      }
      setModalVisible(false);
      form.resetFields();
      fetchMedications();
    } catch (error) {
      message.error(`Failed to ${editingMedication ? 'update' : 'create'} medication`);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'green',
      discontinued: 'red',
      completed: 'blue',
      on_hold: 'orange'
    };
    return colors[status] || 'default';
  };

  const isExpiringSoon = (endDate) => {
    if (!endDate) return false;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(endDate) <= thirtyDaysFromNow;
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
      title: 'Medication',
      dataIndex: 'medication_name',
      key: 'medication_name',
      render: (text, record) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.generic_name && (
            <div className="text-sm text-gray-500">Generic: {record.generic_name}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Dosage',
      dataIndex: 'dosage',
      key: 'dosage',
      render: (dosage, record) => (
        <div>
          <div>{dosage} {record.dosage_unit}</div>
          <div className="text-sm text-gray-500">{record.frequency}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Space direction="vertical" size="small">
          <Tag color={getStatusColor(status)}>
            {status?.replace('_', ' ').toUpperCase()}
          </Tag>
          {record.end_date && isExpiringSoon(record.end_date) && status === 'active' && (
            <Tag color="orange" icon={<ExclamationCircleOutlined />}>
              EXPIRING SOON
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'Start Date',
      dataIndex: 'start_date',
      key: 'start_date',
      render: (date) => date ? new Date(date).toLocaleDateString() : '-',
      sorter: (a, b) => new Date(a.start_date) - new Date(b.start_date),
    },
    {
      title: 'End Date',
      dataIndex: 'end_date',
      key: 'end_date',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'Ongoing',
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
                title="Are you sure you want to delete this medication?"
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

  const filteredMedications = medications.filter(medication => {
    const matchesSearch = !searchTerm || 
      medication.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medication.medication_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medication.generic_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPatient = !selectedPatient || medication.patient_id === selectedPatient;
    const matchesStatus = !selectedStatus || medication.status === selectedStatus;

    return matchesSearch && matchesPatient && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Medications Management</h1>
        
        {/* Statistics Cards */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Medications"
                value={stats.totalMedications}
                prefix={<MedicineBoxOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Medications"
                value={stats.activeMedications}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Expiring Soon"
                value={stats.expiringSoon}
                valueStyle={{ color: '#fa8c16' }}
                prefix={<ExclamationCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Patients on Meds"
                value={stats.patientsOnMeds}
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
                placeholder="Search medications..."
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
                placeholder="Filter by Status"
                allowClear
                style={{ width: '100%' }}
                value={selectedStatus}
                onChange={setSelectedStatus}
              >
                <Option value="active">Active</Option>
                <Option value="discontinued">Discontinued</Option>
                <Option value="completed">Completed</Option>
                <Option value="on_hold">On Hold</Option>
              </Select>
            </Col>
            <Col span={6} className="text-right">
              {user?.role !== 'read_only' && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleCreate}
                >
                  New Medication
                </Button>
              )}
            </Col>
          </Row>
        </Card>
      </div>

      {/* Medications Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredMedications}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} medications`,
          }}
          scroll={{ x: 1400 }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={`${editingMedication ? 'Edit' : 'Add New'} Medication`}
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
                name="medication_name"
                label="Medication Name"
                rules={[{ required: true, message: 'Please enter medication name' }]}
              >
                <Input placeholder="Enter medication name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="generic_name"
                label="Generic Name"
              >
                <Input placeholder="Enter generic name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select Status">
                  <Option value="active">Active</Option>
                  <Option value="discontinued">Discontinued</Option>
                  <Option value="completed">Completed</Option>
                  <Option value="on_hold">On Hold</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="dosage"
                label="Dosage"
                rules={[{ required: true, message: 'Please enter dosage' }]}
              >
                <InputNumber
                  min={0}
                  step={0.5}
                  style={{ width: '100%' }}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="dosage_unit"
                label="Dosage Unit"
                rules={[{ required: true, message: 'Please select dosage unit' }]}
              >
                <Select placeholder="Select Unit">
                  <Option value="mg">mg</Option>
                  <Option value="g">g</Option>
                  <Option value="ml">ml</Option>
                  <Option value="tablets">tablets</Option>
                  <Option value="capsules">capsules</Option>
                  <Option value="drops">drops</Option>
                  <Option value="units">units</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="frequency"
                label="Frequency"
                rules={[{ required: true, message: 'Please enter frequency' }]}
              >
                <Select placeholder="Select Frequency">
                  <Option value="Once daily">Once daily</Option>
                  <Option value="Twice daily">Twice daily</Option>
                  <Option value="Three times daily">Three times daily</Option>
                  <Option value="Four times daily">Four times daily</Option>
                  <Option value="Every 4 hours">Every 4 hours</Option>
                  <Option value="Every 6 hours">Every 6 hours</Option>
                  <Option value="Every 8 hours">Every 8 hours</Option>
                  <Option value="Every 12 hours">Every 12 hours</Option>
                  <Option value="As needed">As needed</Option>
                  <Option value="Weekly">Weekly</Option>
                  <Option value="Monthly">Monthly</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="start_date"
                label="Start Date"
                rules={[{ required: true, message: 'Please select start date' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="end_date"
                label="End Date"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="instructions"
            label="Instructions"
          >
            <TextArea rows={2} placeholder="Enter medication instructions..." />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Notes"
          >
            <TextArea rows={3} placeholder="Enter additional notes..." />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingMedication ? 'Update' : 'Create'} Medication
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="Medication Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={null}
        width={600}
      >
        {viewingMedication && (
          <div className="space-y-4">
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Patient:</label>
                  <p className="mt-1">{viewingMedication.patient_name}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Status:</label>
                  <p className="mt-1">
                    <Tag color={getStatusColor(viewingMedication.status)}>
                      {viewingMedication.status?.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Medication Name:</label>
                  <p className="mt-1">{viewingMedication.medication_name}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Generic Name:</label>
                  <p className="mt-1">{viewingMedication.generic_name || 'Not specified'}</p>
                </div>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Dosage:</label>
                  <p className="mt-1">{viewingMedication.dosage} {viewingMedication.dosage_unit}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Frequency:</label>
                  <p className="mt-1">{viewingMedication.frequency}</p>
                </div>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">Start Date:</label>
                  <p className="mt-1">{viewingMedication.start_date ? new Date(viewingMedication.start_date).toLocaleDateString() : 'Not specified'}</p>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <label className="font-medium text-gray-700">End Date:</label>
                  <p className="mt-1">{viewingMedication.end_date ? new Date(viewingMedication.end_date).toLocaleDateString() : 'Ongoing'}</p>
                </div>
              </Col>
            </Row>

            <div>
              <label className="font-medium text-gray-700">Instructions:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingMedication.instructions || 'No specific instructions'}</p>
            </div>

            <div>
              <label className="font-medium text-gray-700">Notes:</label>
              <p className="mt-1 p-3 bg-gray-50 rounded">{viewingMedication.notes || 'No notes available'}</p>
            </div>

            <div className="text-sm text-gray-500 border-t pt-3">
              <p>Created: {new Date(viewingMedication.created_at).toLocaleString()}</p>
              {viewingMedication.updated_at && (
                <p>Updated: {new Date(viewingMedication.updated_at).toLocaleString()}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Medications;