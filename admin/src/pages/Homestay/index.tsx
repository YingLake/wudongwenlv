import { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Space, message, Popconfirm, Image,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { homestayApi } from '../../utils/api';

export default function HomestayPage() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await homestayApi.list({ page, pageSize });
      setList(result.list);
      setTotal(result.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [page]);

  const handleCreate = () => {
    setEditItem(null);
    form.resetFields();
    form.setFieldsValue({ status: 1, starRating: 0 });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditItem(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    await homestayApi.delete(id);
    message.success('删除成功');
    fetchList();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editItem) {
      await homestayApi.update(editItem.id, values);
      message.success('更新成功');
    } else {
      await homestayApi.create(values);
      message.success('创建成功');
    }
    setModalOpen(false);
    fetchList();
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '封面', dataIndex: 'coverImage', key: 'coverImage', width: 80,
      render: (src: string) => (
        <Image src={src || 'https://picsum.photos/seed/default/100/100'} width={50} height={50} style={{ borderRadius: 4, objectFit: 'cover' }} />
      ),
    },
    { title: '民宿名称', dataIndex: 'name', key: 'name' },
    { title: '地址', dataIndex: 'address', key: 'address', ellipsis: true },
    {
      title: '评分', dataIndex: 'starRating', key: 'starRating', width: 80,
      render: (v: number) => <Tag color="orange">{v}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (v: number) => v === 1 ? <Tag color="green">营业中</Tag> : <Tag color="red">已停业</Tag>,
    },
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
        <h2>民宿管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} style={{ background: '#ff6600', borderColor: '#ff6600' }}>
          新增民宿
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
        title={editItem ? '编辑民宿' : '新增民宿'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="民宿名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="address" label="地址" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="coverImage" label="封面图片URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="images" label="图片列表（JSON数组）">
            <Input placeholder='["https://...", "https://..."]' />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="phone" label="联系电话">
              <Input />
            </Form.Item>
            <Form.Item name="starRating" label="星级评分">
              <InputNumber min={0} max={5} step={0.1} />
            </Form.Item>
            <Form.Item name="status" label="状态">
              <Select>
                <Select.Option value={1}>营业中</Select.Option>
                <Select.Option value={0}>已停业</Select.Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
