import { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, InputNumber, Select, Space, message, Popconfirm, Tag,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { roomTypeApi, homestayApi } from '../../utils/api';

export default function RoomTypePage() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [homestays, setHomestays] = useState<any[]>([]);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await roomTypeApi.list({ page, pageSize });
      setList(result.list);
      setTotal(result.total);
    } finally {
      setLoading(false);
    }
  };

  const fetchHomestays = async () => {
    try {
      const result = await homestayApi.list({ page: 1, pageSize: 100 });
      setHomestays(result.list);
    } catch {}
  };

  useEffect(() => {
    fetchList();
    fetchHomestays();
  }, [page]);

  const handleCreate = () => {
    setEditItem(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditItem(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    await roomTypeApi.delete(id);
    message.success('删除成功');
    fetchList();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    values.amenities = values.amenities ? values.amenities.split(',').map((s: string) => s.trim()) : [];
    if (editItem) {
      await roomTypeApi.update(editItem.id, values);
      message.success('更新成功');
    } else {
      await roomTypeApi.create(values);
      message.success('创建成功');
    }
    setModalOpen(false);
    fetchList();
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '房型名称', dataIndex: 'name', key: 'name' },
    {
      title: '所属民宿', dataIndex: 'homestay', key: 'homestay',
      render: (h: any) => h?.name || '-',
    },
    { title: '床型', dataIndex: 'bedType', key: 'bedType' },
    { title: '最大入住', dataIndex: 'maxGuests', key: 'maxGuests', width: 80 },
    {
      title: '价格(元/晚)', dataIndex: 'basePrice', key: 'basePrice', width: 100,
      render: (v: number) => <Tag color="orange">¥{v}</Tag>,
    },
    { title: '房间数', dataIndex: 'quantity', key: 'quantity', width: 60 },
    {
      title: '操作', key: 'action', width: 160,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>房型管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} style={{ background: '#ff6600', borderColor: '#ff6600' }}>
          新增房型
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={list}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条`,
        }}
      />

      <Modal
        title={editItem ? '编辑房型' : '新增房型'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="homestayId" label="所属民宿" rules={[{ required: true }]}>
            <Select>
              {homestays.map((h) => (
                <Select.Option key={h.id} value={h.id}>{h.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="name" label="房型名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="bedType" label="床型">
              <Input placeholder="如：1.8m大床" />
            </Form.Item>
            <Form.Item name="maxGuests" label="最大入住人数">
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="basePrice" label="价格(元/晚)" rules={[{ required: true }]}>
              <InputNumber min={0} step={10} />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="area" label="面积(㎡)">
              <InputNumber min={0} step={0.1} />
            </Form.Item>
            <Form.Item name="quantity" label="房间数量">
              <InputNumber min={1} />
            </Form.Item>
          </div>
          <Form.Item name="amenities" label="配套设施（逗号分隔）">
            <Input placeholder="如：空调,独立卫浴,电视" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
