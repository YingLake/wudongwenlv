import { useState, useEffect } from 'react';
import {
  Card, Select, Form, Input, Button, Spin, message, Empty,
} from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { checkinApi, homestayApi } from '../../utils/api';

export default function CheckinInfoPage() {
  const [homestays, setHomestays] = useState<any[]>([]);
  const [selectedHomestay, setSelectedHomestay] = useState<number | null>(null);
  const [checkinInfo, setCheckinInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await homestayApi.list({ page: 1, pageSize: 100 });
        setHomestays(result.list);
      } catch {}
    };
    fetch();
  }, []);

  const handleHomestayChange = async (homestayId: number) => {
    setSelectedHomestay(homestayId);
    setLoading(true);
    try {
      const data = await checkinApi.detail(homestayId);
      setCheckinInfo(data);
      if (data) {
        form.setFieldsValue(data);
      } else {
        form.resetFields();
        form.setFieldsValue({ homestayId, checkinTime: '14:00', checkoutTime: '12:00' });
      }
    } catch {
      setCheckinInfo(null);
      form.resetFields();
      form.setFieldsValue({ homestayId, checkinTime: '14:00', checkoutTime: '12:00' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      if (checkinInfo?.id) {
        await checkinApi.update(checkinInfo.id, values);
        message.success('更新成功');
      } else {
        await checkinApi.create(values);
        message.success('创建成功');
      }
      handleHomestayChange(selectedHomestay!);
    } catch {
      // 错误已在拦截器中处理
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>入住须知管理</h2>

      <Card style={{ marginBottom: 16 }}>
        <span style={{ marginRight: 8 }}>选择民宿：</span>
        <Select
          placeholder="请选择民宿"
          style={{ width: 300 }}
          value={selectedHomestay}
          onChange={handleHomestayChange}
          options={homestays.map((h) => ({ label: h.name, value: h.id }))}
        />
      </Card>

      {!selectedHomestay ? (
        <Card><Empty description="请先选择民宿" /></Card>
      ) : (
        <Spin spinning={loading}>
          <Card>
            <Form form={form} layout="vertical">
              <Form.Item name="homestayId" hidden>
                <Input />
              </Form.Item>

              <div style={{ display: 'flex', gap: 24 }}>
                <Form.Item name="checkinTime" label="入住时间" rules={[{ required: true }]}>
                  <Input placeholder="如：14:00" />
                </Form.Item>
                <Form.Item name="checkoutTime" label="退房时间" rules={[{ required: true }]}>
                  <Input placeholder="如：12:00" />
                </Form.Item>
              </div>

              <Form.Item name="cancellationPolicy" label="退订政策">
                <Input.TextArea
                  rows={2}
                  placeholder="如：入住前3天可免费取消；前1-3天取消收取50%..."
                />
              </Form.Item>

              <Form.Item name="content" label="入住须知内容">
                <Input.TextArea
                  rows={6}
                  placeholder="请输入入住须知详细内容..."
                />
              </Form.Item>

              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={saving}
                size="large"
                style={{ background: '#ff6600', borderColor: '#ff6600' }}
              >
                保存
              </Button>
            </Form>
          </Card>
        </Spin>
      )}
    </div>
  );
}
