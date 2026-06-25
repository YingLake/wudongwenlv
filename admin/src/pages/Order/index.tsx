import { useState, useEffect } from 'react';
import {
  Table, Tag, Select, Space, Button, message, Popconfirm, Descriptions, Modal,
} from 'antd';
import { EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import { orderApi } from '../../utils/api';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待支付', color: 'orange' },
  confirmed: { label: '已确认', color: 'green' },
  checked_in: { label: '已入住', color: 'blue' },
  checked_out: { label: '已离店', color: 'default' },
  cancelled: { label: '已取消', color: 'red' },
  refunded: { label: '已退款', color: 'default' },
};

const statusOptions = Object.entries(statusMap).map(([value, { label }]) => ({
  value,
  label,
}));

export default function OrderPage() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<any>(null);

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await orderApi.list({ page, pageSize, status });
      setList(result.list);
      setTotal(result.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [page, status]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await orderApi.updateStatus(id, newStatus);
      message.success('状态更新成功');
      fetchList();
    } catch {}
  };

  const handleDelete = async (id: number) => {
    await orderApi.delete(id);
    message.success('删除成功');
    fetchList();
  };

  const showDetail = (record: any) => {
    setDetail(record);
    setDetailOpen(true);
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo', width: 160 },
    { title: '民宿', dataIndex: 'homestayName', key: 'homestayName' },
    { title: '房型', dataIndex: 'roomTypeName', key: 'roomTypeName' },
    { title: '入住', dataIndex: 'checkinDate', key: 'checkinDate', width: 100 },
    { title: '离店', dataIndex: 'checkoutDate', key: 'checkoutDate', width: 100 },
    { title: '晚数', dataIndex: 'nights', key: 'nights', width: 50 },
    {
      title: '总价', dataIndex: 'totalPrice', key: 'totalPrice', width: 90,
      render: (v: number) => <Tag color="orange">¥{v}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => {
        const info = statusMap[s];
        return <Tag color={info?.color}>{info?.label || s}</Tag>;
      },
    },
    {
      title: '操作', key: 'action', width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => showDetail(record)}>
            详情
          </Button>
          <Select
            size="small"
            value={record.status}
            onChange={(v) => handleStatusChange(record.id, v)}
            style={{ width: 90 }}
            options={statusOptions}
          />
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
        <h2>订单管理</h2>
        <Space>
          <span>筛选状态：</span>
          <Select
            allowClear
            placeholder="全部订单"
            style={{ width: 120 }}
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            options={statusOptions}
          />
        </Space>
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
        title="订单详情"
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={600}
      >
        {detail && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="订单号" span={2}>{detail.orderNo}</Descriptions.Item>
            <Descriptions.Item label="民宿">{detail.homestayName}</Descriptions.Item>
            <Descriptions.Item label="房型">{detail.roomTypeName}</Descriptions.Item>
            <Descriptions.Item label="入住日期">{detail.checkinDate}</Descriptions.Item>
            <Descriptions.Item label="离店日期">{detail.checkoutDate}</Descriptions.Item>
            <Descriptions.Item label="入住人数">{detail.guests} 人</Descriptions.Item>
            <Descriptions.Item label="晚数">{detail.nights} 晚</Descriptions.Item>
            <Descriptions.Item label="总价" span={2}>
              <span style={{ color: '#ff6600', fontWeight: 'bold', fontSize: 18 }}>¥{detail.totalPrice}</span>
            </Descriptions.Item>
            <Descriptions.Item label="订单状态" span={2}>
              <Tag color={statusMap[detail.status]?.color}>{statusMap[detail.status]?.label}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="退订政策" span={2}>{detail.cancellationPolicy || '无'}</Descriptions.Item>
            <Descriptions.Item label="用户备注" span={2}>{detail.remark || '无'}</Descriptions.Item>
            <Descriptions.Item label="创建时间" span={2}>{detail.createdAt}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
